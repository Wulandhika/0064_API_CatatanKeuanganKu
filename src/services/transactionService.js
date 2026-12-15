
const { pool } = require("../config/db");

const {
    validateUserId
} = require("../utils/token");

// ============================================
// CUSTOM TRANSACTION ERROR
// ============================================

function createError(status, message, code) {

    const error = new Error(message);

    error.status = status;
    error.code = code;

    return error;
}

// ============================================
// TRANSAKSI TIDAK DITEMUKAN
// ============================================

function transactionNotFound() {

    return createError(

        404,

        "Transaksi tidak ditemukan.",

        "TRANSACTION_NOT_FOUND"

    );
}

// ============================================
// KATEGORI TIDAK VALID
// ============================================

function invalidCategory() {

    return createError(

        400,

        "Kategori transaksi tidak valid atau tidak tersedia.",

        "INVALID_TRANSACTION_CATEGORY"

    );
}

// ============================================
// FORMAT DATA TRANSAKSI
// ============================================

function formatTransaction(transaction) {

    return {

        id: validateUserId(
            transaction.id
        ),

        user_id: validateUserId(
            transaction.user_id
        ),

        category_id: validateUserId(
            transaction.category_id
        ),

        category_name:
            transaction.category_name,

        type:
            transaction.type,

        amount:
            String(transaction.amount),

        description:
            transaction.description ?? null,

        transaction_date:
            transaction.transaction_date,

        created_at:
            transaction.created_at,

        updated_at:
            transaction.updated_at

    };
}

// ============================================
// QUERY DASAR TRANSAKSI
// ============================================

const TRANSACTION_SELECT = `

    SELECT

        t.id,
        t.user_id,
        t.category_id,

        c.name AS category_name,

        c.type,

        t.amount,
        t.description,

        TO_CHAR(
            t.transaction_date,
            'YYYY-MM-DD'
        ) AS transaction_date,

        t.created_at,
        t.updated_at

    FROM transactions t

    INNER JOIN categories c

        ON c.id = t.category_id

        AND c.user_id = t.user_id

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
// VALIDASI KEPEMILIKAN KATEGORI
// ============================================

async function getOwnedCategory(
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

    return result.rows[0];
}

// ============================================
// PENANGANAN ERROR DATABASE
// ============================================

function handleDatabaseError(error) {

    if (error.code === "23503") {

        throw invalidCategory();
    }

    if (
        error.code === "22003" ||
        error.code === "23514"
    ) {

        throw createError(

            400,

            "Data transaksi tidak memenuhi ketentuan yang berlaku.",

            "INVALID_TRANSACTION_DATA"

        );
    }

    throw error;
}

// ============================================
// TAMBAH TRANSAKSI
// REQ-F07
// ============================================

async function createTransaction(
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

                // Memastikan kategori milik
                // pengguna yang sedang login.

                const category =
                    await getOwnedCategory(

                        client,

                        ownerId,

                        categoryId

                    );

                const result =
                    await client.query(

                        `
                        INSERT INTO transactions (

                            user_id,
                            category_id,
                            amount,
                            description,
                            transaction_date

                        )

                        VALUES (
                            $1,
                            $2,
                            $3,
                            $4,
                            $5
                        )

                        RETURNING

                            id,
                            user_id,
                            category_id,
                            amount,
                            description,

                            TO_CHAR(
                                transaction_date,
                                'YYYY-MM-DD'
                            ) AS transaction_date,

                            created_at,
                            updated_at
                        `,

                        [
                            ownerId,

                            categoryId,

                            data.amount,

                            data.description ?? null,

                            data.transaction_date
                        ]

                    );

                return formatTransaction({

                    ...result.rows[0],

                    category_name:
                        category.name,

                    type:
                        category.type

                });
            }
        );

    } catch (error) {

        return handleDatabaseError(error);
    }
}

// ============================================
// LIHAT DAFTAR DAN CARI TRANSAKSI
// REQ-F08, REQ-F11
// ============================================

async function getTransactions(
    userId,
    filters = {}
) {

    const ownerId =
        validateUserId(userId);

    const {

        q,

        category_id,

        type,

        month,

        year,

        start_date,

        end_date

    } = filters;

    const values = [
        ownerId
    ];

    const conditions = [
        "t.user_id = $1"
    ];

    // ========================================
    // SEARCH BERDASARKAN DESKRIPSI
    // ========================================

    if (
        typeof q === "string" &&
        q.trim()
    ) {

        values.push(
            q.trim()
        );

        conditions.push(

            `STRPOS(

                LOWER(
                    COALESCE(t.description, '')
                ),

                LOWER(
                    $${values.length}::text
                )

            ) > 0`

        );
    }

    // ========================================
    // FILTER KATEGORI
    // ========================================

    if (category_id !== undefined) {

        values.push(
            validateUserId(category_id)
        );

        conditions.push(

            `t.category_id = $${values.length}`

        );
    }

    // ========================================
    // FILTER TIPE TRANSAKSI
    // ========================================

    if (type !== undefined) {

        values.push(type);

        conditions.push(

            `c.type = $${values.length}`

        );
    }

    // ========================================
    // FILTER BULAN DAN TAHUN
    // ========================================

    if (month !== undefined) {

        values.push(month);

        conditions.push(

            `EXTRACT(
                MONTH FROM t.transaction_date
            ) = $${values.length}::integer`

        );
    }

    if (year !== undefined) {

        values.push(year);

        conditions.push(

            `EXTRACT(
                YEAR FROM t.transaction_date
            ) = $${values.length}::integer`

        );
    }

    // ========================================
    // FILTER TANGGAL AWAL
    // ========================================

    if (start_date !== undefined) {

        values.push(start_date);

        conditions.push(

            `t.transaction_date >=
                $${values.length}::date`

        );
    }

    // ========================================
    // FILTER TANGGAL AKHIR
    // ========================================

    if (end_date !== undefined) {

        values.push(end_date);

        conditions.push(

            `t.transaction_date <=
                $${values.length}::date`

        );
    }

    // ========================================
    // AMBIL DATA TRANSAKSI
    // ========================================

    const result = await pool.query(

        `
        ${TRANSACTION_SELECT}

        WHERE ${conditions.join(" AND ")}

        ORDER BY

            t.transaction_date DESC,

            t.created_at DESC,

            t.id DESC
        `,

        values

    );

    return result.rows.map(
        formatTransaction
    );
}

// ============================================
// LIHAT DETAIL TRANSAKSI
// REQ-F08
// ============================================

async function getTransactionById(
    userId,
    transactionId
) {

    const ownerId =
        validateUserId(userId);

    const id =
        validateUserId(transactionId);

    const result = await pool.query(

        `
        ${TRANSACTION_SELECT}

        WHERE t.id = $1
          AND t.user_id = $2

        LIMIT 1
        `,

        [
            id,
            ownerId
        ]

    );

    if (result.rowCount === 0) {

        throw transactionNotFound();
    }

    return formatTransaction(
        result.rows[0]
    );
}

// ============================================
// UBAH TRANSAKSI
// REQ-F09
// ============================================

async function updateTransaction(
    userId,
    transactionId,
    data
) {

    const ownerId =
        validateUserId(userId);

    const id =
        validateUserId(transactionId);

    try {

        return await runTransaction(
            async (client) => {

                // Memastikan transaksi milik
                // pengguna yang sedang login.

                const existingResult =
                    await client.query(

                        `
                        SELECT

                            id,
                            user_id,
                            category_id,
                            amount,
                            description,

                            TO_CHAR(
                                transaction_date,
                                'YYYY-MM-DD'
                            ) AS transaction_date

                        FROM transactions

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

                    throw transactionNotFound();
                }

                const existingTransaction =
                    existingResult.rows[0];

                // ====================================
                // MENDUKUNG PATCH SEBAGIAN DATA
                // ====================================

                const updatedCategoryId =

                    data.category_id !== undefined

                        ? validateUserId(
                            data.category_id
                        )

                        : validateUserId(
                            existingTransaction.category_id
                        );

                const updatedAmount =

                    data.amount !== undefined

                        ? data.amount

                        : existingTransaction.amount;

                const updatedDescription =

                    data.description !== undefined

                        ? data.description

                        : existingTransaction.description;

                const updatedDate =

                    data.transaction_date !== undefined

                        ? data.transaction_date

                        : existingTransaction.transaction_date;

                // Memeriksa kepemilikan kategori.

                const category =
                    await getOwnedCategory(

                        client,

                        ownerId,

                        updatedCategoryId

                    );

                const result =
                    await client.query(

                        `
                        UPDATE transactions

                        SET

                            category_id = $1,

                            amount = $2,

                            description = $3,

                            transaction_date = $4

                        WHERE id = $5
                          AND user_id = $6

                        RETURNING

                            id,
                            user_id,
                            category_id,
                            amount,
                            description,

                            TO_CHAR(
                                transaction_date,
                                'YYYY-MM-DD'
                            ) AS transaction_date,

                            created_at,
                            updated_at
                        `,

                        [
                            updatedCategoryId,

                            updatedAmount,

                            updatedDescription,

                            updatedDate,

                            id,

                            ownerId
                        ]

                    );

                return formatTransaction({

                    ...result.rows[0],

                    category_name:
                        category.name,

                    type:
                        category.type

                });
            }
        );

    } catch (error) {

        return handleDatabaseError(error);
    }
}

// ============================================
// HAPUS TRANSAKSI
// REQ-F10
// ============================================

async function deleteTransaction(
    userId,
    transactionId
) {

    const ownerId =
        validateUserId(userId);

    const id =
        validateUserId(transactionId);

    const result = await pool.query(

        `
        DELETE FROM transactions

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

        throw transactionNotFound();
    }

    return {

        id: validateUserId(
            result.rows[0].id
        )

    };
}

// ============================================
// EXPORT TRANSACTION SERVICE
// ============================================

module.exports = {

    createTransaction,

    getTransactions,

    getTransactionById,

    updateTransaction,

    deleteTransaction

};
