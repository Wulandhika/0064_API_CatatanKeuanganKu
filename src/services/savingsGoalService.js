
const { pool } = require("../config/db");

const {
    validateUserId
} = require("../utils/token");

// ============================================
// CUSTOM SAVINGS GOAL ERROR
// ============================================

function createError(status, message, code) {

    const error = new Error(message);

    error.status = status;
    error.code = code;

    return error;
}

// ============================================
// TARGET TABUNGAN TIDAK DITEMUKAN
// ============================================

function savingsGoalNotFound() {

    return createError(

        404,

        "Target tabungan tidak ditemukan.",

        "SAVINGS_GOAL_NOT_FOUND"

    );
}

// ============================================
// NORMALISASI NAMA TARGET TABUNGAN
// ============================================

function normalizeName(value) {

    return value
        .trim()
        .replace(/\s+/gu, " ");
}

// ============================================
// FORMAT DATA TARGET TABUNGAN
// ============================================

function formatSavingsGoal(goal) {

    return {

        id: validateUserId(
            goal.id
        ),

        user_id: validateUserId(
            goal.user_id
        ),

        goal_name:
            goal.goal_name,

        target_amount:
            String(goal.target_amount),

        current_amount:
            String(goal.current_amount),

        target_date:
            goal.target_date ?? null,

        remaining_amount:
            String(goal.remaining_amount),

        progress_percentage:
            Number(goal.progress_percentage),

        is_completed:
            Boolean(goal.is_completed),

        created_at:
            goal.created_at,

        updated_at:
            goal.updated_at

    };
}

// ============================================
// QUERY DASAR TARGET TABUNGAN
// ============================================

// Perhitungan dilakukan menggunakan NUMERIC
// PostgreSQL agar nominal tetap presisi.

const SAVINGS_GOAL_FIELDS = `

    id,

    user_id,

    goal_name,

    target_amount,

    current_amount,

    TO_CHAR(
        target_date,
        'YYYY-MM-DD'
    ) AS target_date,

    GREATEST(

        target_amount - current_amount,

        0::numeric

    ) AS remaining_amount,

    LEAST(

        ROUND(

            (
                current_amount /
                NULLIF(target_amount, 0)
            ) * 100,

            2

        ),

        100::numeric

    ) AS progress_percentage,

    (
        current_amount >= target_amount
    ) AS is_completed,

    created_at,

    updated_at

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
// PENANGANAN ERROR DATABASE
// ============================================

function handleDatabaseError(error) {

    if (

        error.code === "22003" ||

        error.code === "22001" ||

        error.code === "22007" ||

        error.code === "22008" ||

        error.code === "23514" ||

        error.code === "23502"

    ) {

        throw createError(

            400,

            "Data target tabungan tidak memenuhi ketentuan yang berlaku.",

            "INVALID_SAVINGS_GOAL_DATA"

        );
    }

    throw error;
}

// ============================================
// TAMBAH TARGET TABUNGAN
// POST /api/savings-goals
// REQ-F19
// ============================================

async function createSavingsGoal(
    userId,
    data
) {

    const ownerId =
        validateUserId(userId);

    const goalName =
        normalizeName(data.goal_name);

    try {

        const result = await pool.query(

            `
            INSERT INTO savings_goals (

                user_id,

                goal_name,

                target_amount,

                current_amount,

                target_date

            )

            VALUES (

                $1,

                $2,

                $3,

                0,

                $4

            )

            RETURNING

                ${SAVINGS_GOAL_FIELDS}
            `,

            [

                ownerId,

                goalName,

                data.target_amount,

                data.target_date ?? null

            ]

        );

        return formatSavingsGoal(
            result.rows[0]
        );

    } catch (error) {

        return handleDatabaseError(error);
    }
}

// ============================================
// LIHAT DAFTAR DAN CARI TARGET TABUNGAN
// GET /api/savings-goals
// REQ-F20, REQ-F23
// ============================================

async function getSavingsGoals(
    userId,
    filters = {}
) {

    const ownerId =
        validateUserId(userId);

    const { q } = filters;

    const values = [
        ownerId
    ];

    const conditions = [
        "user_id = $1"
    ];

    // ========================================
    // PENCARIAN BERDASARKAN NAMA TARGET
    // ========================================

    if (
        typeof q === "string" &&
        q.trim()
    ) {

        values.push(
            normalizeName(q)
        );

        conditions.push(

            `STRPOS(

                LOWER(goal_name),

                LOWER(
                    $${values.length}::text
                )

            ) > 0`

        );
    }

    // ========================================
    // AMBIL DAFTAR TARGET TABUNGAN
    // ========================================

    const result = await pool.query(

        `
        SELECT

            ${SAVINGS_GOAL_FIELDS}

        FROM savings_goals

        WHERE ${conditions.join(" AND ")}

        ORDER BY

            created_at DESC,

            id DESC
        `,

        values

    );

    return result.rows.map(
        formatSavingsGoal
    );
}

// ============================================
// LIHAT DETAIL TARGET TABUNGAN
// GET /api/savings-goals/:id
// REQ-F20
// ============================================

async function getSavingsGoalById(
    userId,
    savingsGoalId
) {

    const ownerId =
        validateUserId(userId);

    const id =
        validateUserId(savingsGoalId);

    const result = await pool.query(

        `
        SELECT

            ${SAVINGS_GOAL_FIELDS}

        FROM savings_goals

        WHERE id = $1
          AND user_id = $2

        LIMIT 1
        `,

        [

            id,

            ownerId

        ]

    );

    if (result.rowCount === 0) {

        throw savingsGoalNotFound();
    }

    return formatSavingsGoal(
        result.rows[0]
    );
}

// ============================================
// UBAH TARGET TABUNGAN
// PATCH /api/savings-goals/:id
// REQ-F21, REQ-F24
// ============================================

async function updateSavingsGoal(
    userId,
    savingsGoalId,
    data
) {

    const ownerId =
        validateUserId(userId);

    const id =
        validateUserId(savingsGoalId);

    try {

        return await runTransaction(
            async (client) => {

                // Memastikan target tabungan
                // milik pengguna yang login.

                const existingResult =
                    await client.query(

                        `
                        SELECT

                            id,

                            user_id,

                            goal_name,

                            target_amount,

                            current_amount,

                            TO_CHAR(
                                target_date,
                                'YYYY-MM-DD'
                            ) AS target_date

                        FROM savings_goals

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

                    throw savingsGoalNotFound();
                }

                const existingGoal =
                    existingResult.rows[0];

                // ====================================
                // MENDUKUNG PATCH SEBAGIAN DATA
                // ====================================

                const updatedGoalName =

                    data.goal_name !== undefined

                        ? normalizeName(
                            data.goal_name
                        )

                        : existingGoal.goal_name;

                const updatedTargetAmount =

                    data.target_amount !== undefined

                        ? data.target_amount

                        : existingGoal.target_amount;

                const updatedCurrentAmount =

                    data.current_amount !== undefined

                        ? data.current_amount

                        : existingGoal.current_amount;

                const updatedTargetDate =

                    data.target_date !== undefined

                        ? data.target_date

                        : existingGoal.target_date;

                // ====================================
                // UPDATE TARGET TABUNGAN
                // ====================================

                // Perubahan nominal terkumpul
                // bersifat manual.
                //
                // Tidak membuat transaksi baru.
                // Tidak mengubah saldo pengguna.

                const result =
                    await client.query(

                        `
                        UPDATE savings_goals

                        SET

                            goal_name = $1,

                            target_amount = $2,

                            current_amount = $3,

                            target_date = $4

                        WHERE id = $5
                          AND user_id = $6

                        RETURNING

                            ${SAVINGS_GOAL_FIELDS}
                        `,

                        [

                            updatedGoalName,

                            updatedTargetAmount,

                            updatedCurrentAmount,

                            updatedTargetDate,

                            id,

                            ownerId

                        ]

                    );

                return formatSavingsGoal(
                    result.rows[0]
                );
            }
        );

    } catch (error) {

        return handleDatabaseError(error);
    }
}

// ============================================
// HAPUS TARGET TABUNGAN
// DELETE /api/savings-goals/:id
// REQ-F22
// ============================================

async function deleteSavingsGoal(
    userId,
    savingsGoalId
) {

    const ownerId =
        validateUserId(userId);

    const id =
        validateUserId(savingsGoalId);

    const result = await pool.query(

        `
        DELETE FROM savings_goals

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

        throw savingsGoalNotFound();
    }

    return {

        id: validateUserId(
            result.rows[0].id
        )

    };
}

// ============================================
// EXPORT SAVINGS GOAL SERVICE
// ============================================

module.exports = {

    createSavingsGoal,

    getSavingsGoals,

    getSavingsGoalById,

    updateSavingsGoal,

    deleteSavingsGoal

};
