
const { pool } = require("../config/db");

const {
    validateUserId
} = require("../utils/token");

// ============================================
// CUSTOM BUDGET ERROR
// ============================================

function createError(status, message, code) {

    const error = new Error(message);

    error.status = status;
    error.code = code;

    return error;
}

function budgetNotFound() {

    return createError(
        404,
        "Anggaran tidak ditemukan.",
        "BUDGET_NOT_FOUND"
    );
}

function invalidCategory() {

    return createError(
        400,
        "Kategori anggaran tidak valid atau tidak tersedia.",
        "INVALID_BUDGET_CATEGORY"
    );
}

function invalidCategoryType() {

    return createError(
        400,
        "Anggaran hanya dapat menggunakan kategori pengeluaran.",
        "INVALID_BUDGET_CATEGORY_TYPE"
    );
}

function duplicateBudget() {

    return createError(
        409,
        "Anggaran untuk kategori dan periode tersebut sudah tersedia.",
        "BUDGET_ALREADY_EXISTS"
    );
}

// ============================================
// FORMAT DATA ANGGARAN
// ============================================

function formatBudget(budget) {

    return {

        id: validateUserId(
            budget.id
        ),

        user_id: validateUserId(
            budget.user_id
        ),

        category_id: validateUserId(
            budget.category_id
        ),

        category_name:
            budget.category_name,

        limit_amount:
            String(budget.limit_amount),

        used_amount:
            String(budget.used_amount),

        remaining_amount:
            String(budget.remaining_amount),

        usage_percentage:
            Number(budget.usage_percentage),

        is_exceeded:
            budget.is_exceeded === true,

        month:
            Number(budget.month),

        year:
            Number(budget.year),

        created_at:
            budget.created_at,

        updated_at:
            budget.updated_at

    };
}

// ============================================
// QUERY DASAR ANGGARAN
// ============================================

// Pemakaian dihitung langsung dari transaksi.
// Tidak menyimpan nominal pemakaian tambahan
// pada tabel budgets.

const BUDGET_SELECT = `

    SELECT

        b.id,
        b.user_id,
        b.category_id,

        c.name AS category_name,

        b.limit_amount,

        spending.used_amount,

        (
            b.limit_amount -
            spending.used_amount
        ) AS remaining_amount,

        ROUND(

            (
                spending.used_amount /
                NULLIF(b.limit_amount, 0)
            ) * 100,

            2

        ) AS usage_percentage,

        (
            spending.used_amount >
            b.limit_amount
        ) AS is_exceeded,

        b.month,
        b.year,
        b.created_at,
        b.updated_at

    FROM budgets b

    INNER JOIN categories c

        ON c.id = b.category_id

        AND c.user_id = b.user_id

        AND c.type = 'expense'

    LEFT JOIN LATERAL (

        SELECT

            COALESCE(

                SUM(t.amount),

                0.00::numeric

            ) AS used_amount

        FROM transactions t

        WHERE t.user_id = b.user_id

          AND t.category_id = b.category_id

          AND t.transaction_date >=
              MAKE_DATE(
                  b.year,
                  b.month,
                  1
              )

          AND t.transaction_date <
              MAKE_DATE(
                  b.year,
                  b.month,
                  1
              ) + INTERVAL '1 month'

    ) spending ON TRUE

`;

// ============================================
// DATABASE TRANSACTION HELPER
// ============================================

async function runTransaction(callback) {

    const client = await pool.connect();

    let transactionStarted = false;

    let releaseError = null;

    try {

        await client.query("BEGIN");

        transactionStarted = true;

        const result =
            await callback(client);

        await client.query("COMMIT");

        transactionStarted = false;

        return result;

    } catch (error) {

        if (transactionStarted) {

            try {

                await client.query("ROLLBACK");

            } catch (rollbackError) {

                releaseError = rollbackError;
            }

        } else {

            releaseError = error;
        }

        throw error;

    } finally {

        client.release(
            releaseError || undefined
        );
    }
}

// ============================================
// VALIDASI KEPEMILIKAN DAN TIPE KATEGORI
// ============================================

async function getOwnedExpenseCategory(
    client,
    userId,
    categoryId
) {

    const result = await client.query(

        `
        SELECT

            id,
            user_id,
            name,
            type

        FROM categories

        WHERE id = $1
          AND user_id = $2

        FOR SHARE
        `,

        [
            categoryId,
            userId
        ]

    );

    if (result.rowCount === 0) {

        throw invalidCategory();
    }

    const category = result.rows[0];

    if (category.type !== "expense") {

        throw invalidCategoryType();
    }

    return category;
}

// ============================================
// AMBIL DETAIL ANGGARAN BERDASARKAN PEMILIK
// ============================================

async function findOwnedBudget(
    database,
    userId,
    budgetId
) {

    const result = await database.query(

        `
        ${BUDGET_SELECT}

        WHERE b.id = $1
          AND b.user_id = $2

        LIMIT 1
        `,

        [
            budgetId,
            userId
        ]

    );

    if (result.rowCount === 0) {

        throw budgetNotFound();
    }

    return formatBudget(
        result.rows[0]
    );
}

// ============================================
// PENANGANAN ERROR DATABASE
// ============================================

function handleDatabaseError(error) {

    if (error.code === "23505") {

        throw duplicateBudget();
    }

    if (error.code === "23503") {

        throw invalidCategory();
    }

    if (

        error.code === "22003" ||

        error.code === "23514" ||

        error.code === "23502"

    ) {

        throw createError(

            400,

            "Data anggaran tidak memenuhi ketentuan yang berlaku.",

            "INVALID_BUDGET_DATA"

        );
    }

    throw error;
}

// ============================================
// TAMBAH ANGGARAN
// POST /api/budgets
// REQ-F25
// ============================================

async function createBudget(
    userId,
    data
) {

    const ownerId =
        validateUserId(userId);

    const categoryId =
        validateUserId(data.category_id);

    try {

        return await runTransaction(
            async (client) => {

                // Kategori harus milik sendiri
                // dan bertipe expense.

                await getOwnedExpenseCategory(

                    client,

                    ownerId,

                    categoryId

                );

                // Memeriksa duplikasi anggaran.

                const duplicateResult =
                    await client.query(

                        `
                        SELECT id

                        FROM budgets

                        WHERE user_id = $1

                          AND category_id = $2

                          AND month = $3

                          AND year = $4

                        LIMIT 1
                        `,

                        [
                            ownerId,
                            categoryId,
                            data.month,
                            data.year
                        ]

                    );

                if (duplicateResult.rowCount > 0) {

                    throw duplicateBudget();
                }

                // Simpan anggaran baru.

                const result = await client.query(

                    `
                    INSERT INTO budgets (

                        user_id,
                        category_id,
                        limit_amount,
                        month,
                        year

                    )

                    VALUES (
                        $1,
                        $2,
                        $3,
                        $4,
                        $5
                    )

                    RETURNING id
                    `,

                    [
                        ownerId,
                        categoryId,
                        data.limit_amount,
                        data.month,
                        data.year
                    ]

                );

                return await findOwnedBudget(

                    client,

                    ownerId,

                    result.rows[0].id

                );
            }
        );

    } catch (error) {

        return handleDatabaseError(error);
    }
}

// ============================================
// LIHAT DAFTAR DAN CARI ANGGARAN
// GET /api/budgets
// REQ-F26, REQ-F29
// ============================================

async function getBudgets(
    userId,
    filters = {}
) {

    const ownerId =
        validateUserId(userId);

    const {

        q,

        category_id,

        month,

        year

    } = filters;

    const values = [
        ownerId
    ];

    const conditions = [
        "b.user_id = $1"
    ];

    // Pencarian berdasarkan nama kategori.

    if (
        typeof q === "string" &&
        q.trim()
    ) {

        values.push(
            q.trim()
        );

        conditions.push(

            `STRPOS(
                LOWER(c.name),
                LOWER($${values.length}::text)
            ) > 0`

        );
    }

    // Filter kategori.

    if (category_id !== undefined) {

        values.push(
            validateUserId(category_id)
        );

        conditions.push(

            `b.category_id = $${values.length}`

        );
    }

    // Filter bulan.

    if (month !== undefined) {

        values.push(month);

        conditions.push(

            `b.month = $${values.length}`

        );
    }

    // Filter tahun.

    if (year !== undefined) {

        values.push(year);

        conditions.push(

            `b.year = $${values.length}`

        );
    }

    const result = await pool.query(

        `
        ${BUDGET_SELECT}

        WHERE ${conditions.join(" AND ")}

        ORDER BY

            b.year DESC,

            b.month DESC,

            b.created_at DESC,

            b.id DESC
        `,

        values

    );

    return result.rows.map(
        formatBudget
    );
}

// ============================================
// LIHAT DETAIL ANGGARAN
// GET /api/budgets/:id
// REQ-F26
// ============================================

async function getBudgetById(
    userId,
    budgetId
) {

    const ownerId =
        validateUserId(userId);

    const id =
        validateUserId(budgetId);

    return await findOwnedBudget(

        pool,

        ownerId,

        id

    );
}

// ============================================
// UBAH ANGGARAN
// PATCH /api/budgets/:id
// REQ-F27
// ============================================

async function updateBudget(
    userId,
    budgetId,
    data
) {

    const ownerId =
        validateUserId(userId);

    const id =
        validateUserId(budgetId);

    try {

        return await runTransaction(
            async (client) => {

                // Memeriksa kepemilikan anggaran.

                const existingResult =
                    await client.query(

                        `
                        SELECT

                            id,
                            user_id,
                            category_id,
                            limit_amount,
                            month,
                            year

                        FROM budgets

                        WHERE id = $1
                          AND user_id = $2

                        FOR UPDATE
                        `,

                        [
                            id,
                            ownerId
                        ]

                    );

                if (
                    existingResult.rowCount === 0
                ) {

                    throw budgetNotFound();
                }

                const existingBudget =
                    existingResult.rows[0];

                // Mendukung PATCH sebagian data.

                const updatedCategoryId =

                    data.category_id !== undefined

                        ? validateUserId(
                            data.category_id
                        )

                        : validateUserId(
                            existingBudget.category_id
                        );

                const updatedLimitAmount =

                    data.limit_amount !== undefined

                        ? data.limit_amount

                        : existingBudget.limit_amount;

                const updatedMonth =

                    data.month !== undefined

                        ? data.month

                        : existingBudget.month;

                const updatedYear =

                    data.year !== undefined

                        ? data.year

                        : existingBudget.year;

                // Memvalidasi kategori pengeluaran.

                await getOwnedExpenseCategory(

                    client,

                    ownerId,

                    updatedCategoryId

                );

                // Memeriksa duplikasi dengan
                // mengecualikan anggaran yang diedit.

                const duplicateResult =
                    await client.query(

                        `
                        SELECT id

                        FROM budgets

                        WHERE user_id = $1

                          AND category_id = $2

                          AND month = $3

                          AND year = $4

                          AND id <> $5

                        LIMIT 1
                        `,

                        [
                            ownerId,
                            updatedCategoryId,
                            updatedMonth,
                            updatedYear,
                            id
                        ]

                    );

                if (duplicateResult.rowCount > 0) {

                    throw duplicateBudget();
                }

                // Update anggaran.

                await client.query(

                    `
                    UPDATE budgets

                    SET

                        category_id = $1,

                        limit_amount = $2,

                        month = $3,

                        year = $4

                    WHERE id = $5
                      AND user_id = $6
                    `,

                    [
                        updatedCategoryId,
                        updatedLimitAmount,
                        updatedMonth,
                        updatedYear,
                        id,
                        ownerId
                    ]

                );

                return await findOwnedBudget(

                    client,

                    ownerId,

                    id

                );
            }
        );

    } catch (error) {

        return handleDatabaseError(error);
    }
}

// ============================================
// HAPUS ANGGARAN
// DELETE /api/budgets/:id
// REQ-F28
// ============================================

async function deleteBudget(
    userId,
    budgetId
) {

    const ownerId =
        validateUserId(userId);

    const id =
        validateUserId(budgetId);

    // Hanya menghapus anggaran.
    // Tidak menghapus kategori atau transaksi.

    const result = await pool.query(

        `
        DELETE FROM budgets

        WHERE id = $1
          AND user_id = $2

        RETURNING id
        `,

        [
            id,
            ownerId
        ]

    );

    if (result.rowCount === 0) {

        throw budgetNotFound();
    }

    return {

        id: validateUserId(
            result.rows[0].id
        )

    };
}

// ============================================
// EXPORT BUDGET SERVICE
// ============================================

module.exports = {

    createBudget,

    getBudgets,

    getBudgetById,

    updateBudget,

    deleteBudget

};
