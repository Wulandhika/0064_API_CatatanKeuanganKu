
const transactionService = require(
    "../services/transactionService"
);

// ============================================
// DAFTAR ERROR TRANSAKSI
// ============================================

const TRANSACTION_ERRORS = Object.freeze({

    TRANSACTION_NOT_FOUND: {

        status: 404,

        message:
            "Transaksi tidak ditemukan."

    },

    INVALID_TRANSACTION_CATEGORY: {

        status: 400,

        message:
            "Kategori transaksi tidak valid atau tidak tersedia."

    },

    INVALID_TRANSACTION_DATA: {

        status: 400,

        message:
            "Data transaksi tidak memenuhi ketentuan yang berlaku."

    }

});

// ============================================
// PENANGANAN ERROR TRANSAKSI
// ============================================

function handleTransactionError(
    error,
    res,
    next
) {

    const knownError = Object.hasOwn(

        TRANSACTION_ERRORS,

        error.code

    )

        ? TRANSACTION_ERRORS[error.code]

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
// TAMBAH TRANSAKSI
// POST /api/transactions
// REQ-F07
// ============================================

async function createTransaction(
    req,
    res,
    next
) {

    try {

        const userId = req.user.id;

        const {

            category_id,

            amount,

            transaction_date,

            description

        } = req.validatedData;

        const transaction =
            await transactionService.createTransaction(

                userId,

                {

                    category_id,

                    amount,

                    transaction_date,

                    description

                }

            );

        return res.status(201).json({

            success: true,

            message:
                "Transaksi berhasil ditambahkan.",

            data: transaction

        });

    } catch (error) {

        return handleTransactionError(

            error,

            res,

            next

        );
    }
}

// ============================================
// LIHAT DAFTAR DAN CARI TRANSAKSI
// GET /api/transactions
// REQ-F08, REQ-F11
// ============================================

async function getTransactions(
    req,
    res,
    next
) {

    try {

        const userId = req.user.id;

        const {

            q,

            category_id,

            type,

            month,

            year,

            start_date,

            end_date

        } = req.validatedData;

        const transactions =
            await transactionService.getTransactions(

                userId,

                {

                    q,

                    category_id,

                    type,

                    month,

                    year,

                    start_date,

                    end_date

                }

            );

        return res.status(200).json({

            success: true,

            message:

                transactions.length === 0

                    ? "Tidak ada transaksi yang ditemukan."

                    : "Daftar transaksi berhasil diperoleh.",

            data: transactions,

            total: transactions.length

        });

    } catch (error) {

        return handleTransactionError(

            error,

            res,

            next

        );
    }
}

// ============================================
// LIHAT DETAIL TRANSAKSI
// GET /api/transactions/:id
// REQ-F08
// ============================================

async function getTransactionById(
    req,
    res,
    next
) {

    try {

        const userId = req.user.id;

        const {
            id
        } = req.validatedData;

        const transaction =
            await transactionService.getTransactionById(

                userId,

                id

            );

        return res.status(200).json({

            success: true,

            message:
                "Detail transaksi berhasil diperoleh.",

            data: transaction

        });

    } catch (error) {

        return handleTransactionError(

            error,

            res,

            next

        );
    }
}

// ============================================
// UBAH TRANSAKSI
// PATCH /api/transactions/:id
// REQ-F09
// ============================================

async function updateTransaction(
    req,
    res,
    next
) {

    try {

        const userId = req.user.id;

        const {

            id,

            category_id,

            amount,

            transaction_date,

            description

        } = req.validatedData;

        const updatedData = {};

        // Mendukung perubahan sebagian data.

        if (category_id !== undefined) {

            updatedData.category_id =
                category_id;
        }

        if (amount !== undefined) {

            updatedData.amount =
                amount;
        }

        if (transaction_date !== undefined) {

            updatedData.transaction_date =
                transaction_date;
        }

        // Null diperbolehkan untuk
        // menghapus deskripsi sebelumnya.

        if (description !== undefined) {

            updatedData.description =
                description;
        }

        const transaction =
            await transactionService.updateTransaction(

                userId,

                id,

                updatedData

            );

        return res.status(200).json({

            success: true,

            message:
                "Transaksi berhasil diperbarui.",

            data: transaction

        });

    } catch (error) {

        return handleTransactionError(

            error,

            res,

            next

        );
    }
}

// ============================================
// HAPUS TRANSAKSI
// DELETE /api/transactions/:id
// REQ-F10
// ============================================

async function deleteTransaction(
    req,
    res,
    next
) {

    try {

        const userId = req.user.id;

        const {
            id
        } = req.validatedData;

        const deletedTransaction =
            await transactionService.deleteTransaction(

                userId,

                id

            );

        return res.status(200).json({

            success: true,

            message:
                "Transaksi berhasil dihapus.",

            data: deletedTransaction

        });

    } catch (error) {

        return handleTransactionError(

            error,

            res,

            next

        );
    }
}

// ============================================
// EXPORT TRANSACTION CONTROLLER
// ============================================

module.exports = {

    createTransaction,

    getTransactions,

    getTransactionById,

    updateTransaction,

    deleteTransaction

};
