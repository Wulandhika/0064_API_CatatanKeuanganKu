
const savingsGoalService = require(
    "../services/savingsGoalService"
);

// ============================================
// DAFTAR ERROR TARGET TABUNGAN
// ============================================

const SAVINGS_GOAL_ERRORS = Object.freeze({

    SAVINGS_GOAL_NOT_FOUND: {

        status: 404,

        message:
            "Target tabungan tidak ditemukan."

    },

    INVALID_SAVINGS_GOAL_DATA: {

        status: 400,

        message:
            "Data target tabungan tidak memenuhi ketentuan yang berlaku."

    }

});

// ============================================
// PENANGANAN ERROR TARGET TABUNGAN
// ============================================

function handleSavingsGoalError(
    error,
    res,
    next
) {

    const knownError = Object.hasOwn(

        SAVINGS_GOAL_ERRORS,

        error.code

    )

        ? SAVINGS_GOAL_ERRORS[error.code]

        : null;

    if (
        knownError &&
        error.status === knownError.status
    ) {

        return res.status(
            knownError.status
        ).json({

            success: false,

            message: knownError.message,

            code: error.code

        });
    }

    // Error yang tidak dikenal diteruskan
    // ke global error handler.

    return next(error);
}

// ============================================
// TAMBAH TARGET TABUNGAN
// POST /api/savings-goals
// REQ-F19
// ============================================

async function createSavingsGoal(
    req,
    res,
    next
) {

    try {

        const userId = req.user.id;

        const {

            goal_name,

            target_amount,

            target_date

        } = req.validatedData;

        // Nominal terkumpul awal ditetapkan
        // menjadi nol oleh service.

        const savingsGoal =
            await savingsGoalService.createSavingsGoal(

                userId,

                {

                    goal_name,

                    target_amount,

                    target_date

                }

            );

        return res.status(201).json({

            success: true,

            message:
                "Target tabungan berhasil ditambahkan.",

            data: savingsGoal

        });

    } catch (error) {

        return handleSavingsGoalError(

            error,

            res,

            next

        );
    }
}

// ============================================
// LIHAT DAFTAR DAN CARI TARGET TABUNGAN
// GET /api/savings-goals
// REQ-F20, REQ-F23
// ============================================

async function getSavingsGoals(
    req,
    res,
    next
) {

    try {

        const userId = req.user.id;

        const {
            q
        } = req.validatedData;

        const savingsGoals =
            await savingsGoalService.getSavingsGoals(

                userId,

                {
                    q
                }

            );

        return res.status(200).json({

            success: true,

            message:

                savingsGoals.length === 0

                    ? "Tidak ada target tabungan yang ditemukan."

                    : "Daftar target tabungan berhasil diperoleh.",

            data: savingsGoals,

            total: savingsGoals.length

        });

    } catch (error) {

        return handleSavingsGoalError(

            error,

            res,

            next

        );
    }
}

// ============================================
// LIHAT DETAIL TARGET TABUNGAN
// GET /api/savings-goals/:id
// REQ-F20
// ============================================

async function getSavingsGoalById(
    req,
    res,
    next
) {

    try {

        const userId = req.user.id;

        const {
            id
        } = req.validatedData;

        const savingsGoal =
            await savingsGoalService.getSavingsGoalById(

                userId,

                id

            );

        return res.status(200).json({

            success: true,

            message:
                "Detail target tabungan berhasil diperoleh.",

            data: savingsGoal

        });

    } catch (error) {

        return handleSavingsGoalError(

            error,

            res,

            next

        );
    }
}

// ============================================
// UBAH TARGET TABUNGAN
// PATCH /api/savings-goals/:id
// REQ-F21, REQ-F24
// ============================================

async function updateSavingsGoal(
    req,
    res,
    next
) {

    try {

        const userId = req.user.id;

        const {

            id,

            goal_name,

            target_amount,

            current_amount,

            target_date

        } = req.validatedData;

        const updatedData = {};

        // Mendukung perubahan sebagian data.

        if (goal_name !== undefined) {

            updatedData.goal_name =
                goal_name;
        }

        if (target_amount !== undefined) {

            updatedData.target_amount =
                target_amount;
        }

        if (current_amount !== undefined) {

            updatedData.current_amount =
                current_amount;
        }

        // Null diperbolehkan untuk
        // menghapus tanggal target sebelumnya.

        if (target_date !== undefined) {

            updatedData.target_date =
                target_date;
        }

        // Perubahan target dan progres tabungan
        // tidak membuat transaksi secara otomatis.

        const savingsGoal =
            await savingsGoalService.updateSavingsGoal(

                userId,

                id,

                updatedData

            );

        return res.status(200).json({

            success: true,

            message:
                "Target tabungan berhasil diperbarui.",

            data: savingsGoal

        });

    } catch (error) {

        return handleSavingsGoalError(

            error,

            res,

            next

        );
    }
}

// ============================================
// HAPUS TARGET TABUNGAN
// DELETE /api/savings-goals/:id
// REQ-F22
// ============================================

async function deleteSavingsGoal(
    req,
    res,
    next
) {

    try {

        const userId = req.user.id;

        const {
            id
        } = req.validatedData;

        const deletedSavingsGoal =
            await savingsGoalService.deleteSavingsGoal(

                userId,

                id

            );

        return res.status(200).json({

            success: true,

            message:
                "Target tabungan berhasil dihapus.",

            data: deletedSavingsGoal

        });

    } catch (error) {

        return handleSavingsGoalError(

            error,

            res,

            next

        );
    }
}

// ============================================
// EXPORT SAVINGS GOAL CONTROLLER
// ============================================

module.exports = {

    createSavingsGoal,

    getSavingsGoals,

    getSavingsGoalById,

    updateSavingsGoal,

    deleteSavingsGoal

};
