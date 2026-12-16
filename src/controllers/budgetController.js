
const budgetService = require(
    "../services/budgetService"
);

// ============================================
// DAFTAR ERROR ANGGARAN
// ============================================

const BUDGET_ERRORS = Object.freeze({

    BUDGET_NOT_FOUND: {

        status: 404,

        message:
            "Anggaran tidak ditemukan."

    },

    INVALID_BUDGET_CATEGORY: {

        status: 400,

        message:
            "Kategori anggaran tidak valid atau tidak tersedia."

    },

    INVALID_BUDGET_CATEGORY_TYPE: {

        status: 400,

        message:
            "Anggaran hanya dapat menggunakan kategori pengeluaran."

    },

    BUDGET_ALREADY_EXISTS: {

        status: 409,

        message:
            "Anggaran untuk kategori dan periode tersebut sudah tersedia."

    },

    INVALID_BUDGET_DATA: {

        status: 400,

        message:
            "Data anggaran tidak memenuhi ketentuan yang berlaku."

    }

});

// ============================================
// PENANGANAN ERROR ANGGARAN
// ============================================

function handleBudgetError(
    error,
    res,
    next
) {

    const knownError = Object.hasOwn(

        BUDGET_ERRORS,

        error.code

    )

        ? BUDGET_ERRORS[error.code]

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

    return next(error);
}

// ============================================
// TAMBAH ANGGARAN
// POST /api/budgets
// REQ-F25
// ============================================

async function createBudget(
    req,
    res,
    next
) {

    try {

        const userId = req.user.id;

        const {

            category_id,

            limit_amount,

            month,

            year

        } = req.validatedData;

        const budget =
            await budgetService.createBudget(

                userId,

                {

                    category_id,

                    limit_amount,

                    month,

                    year

                }

            );

        return res.status(201).json({

            success: true,

            message:
                "Anggaran berhasil ditambahkan.",

            data: budget

        });

    } catch (error) {

        return handleBudgetError(
            error,
            res,
            next
        );
    }
}

// ============================================
// LIHAT DAFTAR DAN CARI ANGGARAN
// GET /api/budgets
// REQ-F26, REQ-F29, REQ-F30
// ============================================

async function getBudgets(
    req,
    res,
    next
) {

    try {

        const userId = req.user.id;

        const {

            q,

            category_id,

            month,

            year

        } = req.validatedData;

        const budgets =
            await budgetService.getBudgets(

                userId,

                {

                    q,

                    category_id,

                    month,

                    year

                }

            );

        return res.status(200).json({

            success: true,

            message:

                budgets.length === 0

                    ? "Tidak ada anggaran yang ditemukan."

                    : "Daftar anggaran berhasil diperoleh.",

            data: budgets,

            total: budgets.length

        });

    } catch (error) {

        return handleBudgetError(
            error,
            res,
            next
        );
    }
}

// ============================================
// LIHAT DETAIL ANGGARAN
// GET /api/budgets/:id
// REQ-F26, REQ-F30
// ============================================

async function getBudgetById(
    req,
    res,
    next
) {

    try {

        const userId = req.user.id;

        const {
            id
        } = req.validatedData;

        const budget =
            await budgetService.getBudgetById(

                userId,

                id

            );

        return res.status(200).json({

            success: true,

            message:
                "Detail anggaran berhasil diperoleh.",

            data: budget

        });

    } catch (error) {

        return handleBudgetError(
            error,
            res,
            next
        );
    }
}

// ============================================
// UBAH ANGGARAN
// PATCH /api/budgets/:id
// REQ-F27
// ============================================

async function updateBudget(
    req,
    res,
    next
) {

    try {

        const userId = req.user.id;

        const {

            id,

            category_id,

            limit_amount,

            month,

            year

        } = req.validatedData;

        const updatedData = {};

        // Mendukung PATCH sebagian data.

        if (category_id !== undefined) {

            updatedData.category_id =
                category_id;
        }

        if (limit_amount !== undefined) {

            updatedData.limit_amount =
                limit_amount;
        }

        if (month !== undefined) {

            updatedData.month =
                month;
        }

        if (year !== undefined) {

            updatedData.year =
                year;
        }

        const budget =
            await budgetService.updateBudget(

                userId,

                id,

                updatedData

            );

        return res.status(200).json({

            success: true,

            message:
                "Anggaran berhasil diperbarui.",

            data: budget

        });

    } catch (error) {

        return handleBudgetError(
            error,
            res,
            next
        );
    }
}

// ============================================
// HAPUS ANGGARAN
// DELETE /api/budgets/:id
// REQ-F28
// ============================================

async function deleteBudget(
    req,
    res,
    next
) {

    try {

        const userId = req.user.id;

        const {
            id
        } = req.validatedData;

        // Hanya menghapus anggaran,
        // tidak menghapus transaksi.

        const deletedBudget =
            await budgetService.deleteBudget(

                userId,

                id

            );

        return res.status(200).json({

            success: true,

            message:
                "Anggaran berhasil dihapus.",

            data: deletedBudget

        });

    } catch (error) {

        return handleBudgetError(
            error,
            res,
            next
        );
    }
}

// ============================================
// EXPORT BUDGET CONTROLLER
// ============================================

module.exports = {

    createBudget,

    getBudgets,

    getBudgetById,

    updateBudget,

    deleteBudget

};
