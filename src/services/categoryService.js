
const { pool } = require("../config/db");

const {
    validateUserId
} = require("../utils/token");

// ============================================
// CUSTOM CATEGORY ERROR
// ============================================

function createError(status, message, code) {

    const error = new Error(message);

    error.status = status;
    error.code = code;

    return error;
}

// ============================================
// FORMAT DATA KATEGORI
// ============================================

function formatCategory(category) {

    return {

        id: validateUserId(category.id),

        user_id: validateUserId(category.user_id),

        name: category.name,

        type: category.type,

        is_used: Boolean(category.is_used),

        created_at: category.created_at,

        updated_at: category.updated_at

    };
}

// ============================================
// ERROR KATEGORI TIDAK DITEMUKAN
// ============================================

function categoryNotFound() {

    return createError(

        404,

        "Kategori tidak ditemukan.",

        "CATEGORY_NOT_FOUND"

    );
}

// ============================================
// PENANGANAN ERROR DATABASE
// ============================================

function handleDatabaseError(error) {

    // Kategori dengan nama dan tipe yang sama
    // pada akun yang sama.

    if (
        error.code === "23505" &&
        error.constraint === "uq_categories_name_type"
    ) {

        throw createError(

            409,

            "Kategori dengan nama dan tipe tersebut sudah tersedia.",

            "CATEGORY_ALREADY_EXISTS"

        );
    }

    // Kategori masih digunakan.

    if (error.code === "23503") {

        throw createError(

            409,

            "Kategori masih digunakan oleh transaksi atau anggaran.",

            "CATEGORY_IN_USE"

        );
    }

    throw error;
}

// ============================================
// TAMBAH KATEGORI
// REQ-F13
// ============================================

async function createCategory(
    userId,
    { name, type }
) {

    const ownerId = validateUserId(userId);

    const normalizedName =
        name.trim().replace(/\s+/gu, " ");

    try {

        const result = await pool.query(

            `
            INSERT INTO categories (
                user_id,
                name,
                type
            )
            VALUES ($1, $2, $3)
            RETURNING
                id,
                user_id,
                name,
                type,
                created_at,
                updated_at
            `,

            [
                ownerId,
                normalizedName,
                type
            ]
        );

        return formatCategory({

            ...result.rows[0],

            is_used: false

        });

    } catch (error) {

        return handleDatabaseError(error);
    }
}

// ============================================
// LIHAT DAFTAR DAN CARI KATEGORI
// REQ-F14, REQ-F16, REQ-F17
// ============================================

async function getCategories(
    userId,
    filters = {}
) {

    const ownerId = validateUserId(userId);

    const { q, type } = filters;

    const values = [ownerId];

    const conditions = [
        "c.user_id = $1"
    ];

    // Pencarian berdasarkan nama kategori.
    // Tidak membedakan huruf besar dan kecil.

    if (typeof q === "string" && q.trim()) {

        values.push(q.trim());

        conditions.push(

            `STRPOS(
                LOWER(c.name),
                LOWER($${values.length}::text)
            ) > 0`

        );
    }

    // Filter tipe income atau expense.

    if (type) {

        values.push(type);

        conditions.push(
            `c.type = $${values.length}`
        );
    }

    const result = await pool.query(

        `
        SELECT
            c.id,
            c.user_id,
            c.name,
            c.type,
            c.created_at,
            c.updated_at,

            (
                EXISTS (
                    SELECT 1
                    FROM transactions t
                    WHERE t.category_id = c.id
                      AND t.user_id = c.user_id
                )
                OR
                EXISTS (
                    SELECT 1
                    FROM budgets b
                    WHERE b.category_id = c.id
                      AND b.user_id = c.user_id
                )
            ) AS is_used

        FROM categories c

        WHERE ${conditions.join(" AND ")}

        ORDER BY
            LOWER(c.name) ASC,
            c.id ASC
        `,

        values
    );

    return result.rows.map(formatCategory);
}

// ============================================
// LIHAT DETAIL KATEGORI
// REQ-F14, REQ-F17
// ============================================

async function getCategoryById(
    userId,
    categoryId
) {

    const ownerId = validateUserId(userId);

    const id = validateUserId(categoryId);

    const result = await pool.query(

        `
        SELECT
            c.id,
            c.user_id,
            c.name,
            c.type,
            c.created_at,
            c.updated_at,

            (
                EXISTS (
                    SELECT 1
                    FROM transactions t
                    WHERE t.category_id = c.id
                      AND t.user_id = c.user_id
                )
                OR
                EXISTS (
                    SELECT 1
                    FROM budgets b
                    WHERE b.category_id = c.id
                      AND b.user_id = c.user_id
                )
            ) AS is_used

        FROM categories c

        WHERE c.id = $1
          AND c.user_id = $2

        LIMIT 1
        `,

        [
            id,
            ownerId
        ]
    );

    if (result.rowCount === 0) {

        throw categoryNotFound();
    }

    return formatCategory(
        result.rows[0]
    );
}

// ============================================
// UBAH KATEGORI
// REQ-F15, REQ-F17
// ============================================

async function updateCategory(
    userId,
    categoryId,
    data
) {

    const ownerId = validateUserId(userId);

    const id = validateUserId(categoryId);

    const client = await pool.connect();

    let transactionStarted = false;

    let releaseError = null;

    try {

        await client.query("BEGIN");

        transactionStarted = true;

        // Mengunci kategori milik akun aktif.

        const existingResult =
            await client.query(

                `
                SELECT
                    id,
                    user_id,
                    name,
                    type
                FROM categories
                WHERE id = $1
                  AND user_id = $2
                FOR UPDATE
                `,

                [
                    id,
                    ownerId
                ]
            );

        if (existingResult.rowCount === 0) {

            throw categoryNotFound();
        }

        const existingCategory =
            existingResult.rows[0];

        // Mendukung PATCH sebagian data.

        const updatedName =
            data.name !== undefined

                ? data.name
                    .trim()
                    .replace(/\s+/gu, " ")

                : existingCategory.name;

        const updatedType =
            data.type !== undefined

                ? data.type

                : existingCategory.type;

        // Memeriksa penggunaan kategori.

        const usageResult =
            await client.query(

                `
                SELECT
                    (
                        EXISTS (
                            SELECT 1
                            FROM transactions
                            WHERE category_id = $1
                              AND user_id = $2
                        )
                        OR
                        EXISTS (
                            SELECT 1
                            FROM budgets
                            WHERE category_id = $1
                              AND user_id = $2
                        )
                    ) AS is_used
                `,

                [
                    id,
                    ownerId
                ]
            );

        const isUsed =
            usageResult.rows[0].is_used;

        // Nama tetap dapat diubah.
        // Tipe tidak dapat diubah jika digunakan.

        if (
            isUsed &&
            updatedType !== existingCategory.type
        ) {

            throw createError(

                409,

                "Tipe kategori tidak dapat diubah karena masih digunakan oleh transaksi atau anggaran.",

                "CATEGORY_TYPE_IN_USE"

            );
        }

        const result = await client.query(

            `
            UPDATE categories

            SET
                name = $1,
                type = $2

            WHERE id = $3
              AND user_id = $4

            RETURNING
                id,
                user_id,
                name,
                type,
                created_at,
                updated_at
            `,

            [
                updatedName,
                updatedType,
                id,
                ownerId
            ]
        );

        const category = formatCategory({

            ...result.rows[0],

            is_used: isUsed

        });

        await client.query("COMMIT");

        transactionStarted = false;

        return category;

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

        // Menangani perlindungan tipe kategori
        // dari trigger PostgreSQL.

        if (
            error.code === "23514" &&
            error.message.includes(
                "Tipe kategori tidak dapat diubah"
            )
        ) {

            throw createError(

                409,

                "Tipe kategori tidak dapat diubah karena masih digunakan.",

                "CATEGORY_TYPE_IN_USE"

            );
        }

        return handleDatabaseError(error);

    } finally {

        client.release(
            releaseError || undefined
        );
    }
}

// ============================================
// HAPUS KATEGORI
// REQ-F15, REQ-F17, REQ-F18
// ============================================

async function deleteCategory(
    userId,
    categoryId
) {

    const ownerId = validateUserId(userId);

    const id = validateUserId(categoryId);

    try {

        // Foreign key PostgreSQL akan menolak
        // penghapusan kategori yang digunakan.

        const result = await pool.query(

            `
            DELETE FROM categories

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

            throw categoryNotFound();
        }

        return {

            id: validateUserId(
                result.rows[0].id
            )

        };

    } catch (error) {

        return handleDatabaseError(error);
    }
}

// ============================================
// EXPORT CATEGORY SERVICE
// ============================================

module.exports = {

    createCategory,

    getCategories,

    getCategoryById,

    updateCategory,

    deleteCategory

};
