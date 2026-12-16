
const billService = require(
    "../services/billService"
);

// ============================================
// DAFTAR ERROR TAGIHAN
// ============================================

const BILL_ERRORS = Object.freeze({

    BILL_NOT_FOUND: {

        status: 404,

        message:
            "Tagihan tidak ditemukan."

    },

    INVALID_BILL_DATA: {

        status: 400,

        message:
            "Data tagihan tidak memenuhi ketentuan yang berlaku."

    }

});

// ============================================
// PENANGANAN ERROR TAGIHAN
// ============================================

function handleBillError(
    error,
    res,
    next
) {

    const knownError = Object.hasOwn(

        BILL_ERRORS,

        error.code

    )

        ? BILL_ERRORS[error.code]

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
// TAMBAH TAGIHAN
// POST /api/bills
// REQ-F31
// ============================================

async function createBill(
    req,
    res,
    next
) {

    try {

        const userId = req.user.id;

        const {

            bill_name,

            amount,

            due_date,

            notes

        } = req.validatedData;

        const bill =
            await billService.createBill(

                userId,

                {

                    bill_name,

                    amount,

                    due_date,

                    notes

                }

            );

        return res.status(201).json({

            success: true,

            message:
                "Tagihan berhasil ditambahkan.",

            data: bill

        });

    } catch (error) {

        return handleBillError(
            error,
            res,
            next
        );
    }
}

// ============================================
// LIHAT DAFTAR, SEARCH, DAN FILTER TAGIHAN
// GET /api/bills
// REQ-F32, REQ-F35
// ============================================

async function getBills(
    req,
    res,
    next
) {

    try {

        const userId = req.user.id;

        const {

            q,

            status,

            start_date,

            end_date

        } = req.validatedData;

        const bills =
            await billService.getBills(

                userId,

                {

                    q,

                    status,

                    start_date,

                    end_date

                }

            );

        return res.status(200).json({

            success: true,

            message:

                bills.length === 0

                    ? "Tidak ada tagihan yang ditemukan."

                    : "Daftar tagihan berhasil diperoleh.",

            data: bills,

            total: bills.length

        });

    } catch (error) {

        return handleBillError(
            error,
            res,
            next
        );
    }
}

// ============================================
// LIHAT DETAIL TAGIHAN
// GET /api/bills/:id
// REQ-F32
// ============================================

async function getBillById(
    req,
    res,
    next
) {

    try {

        const userId = req.user.id;

        const {
            id
        } = req.validatedData;

        const bill =
            await billService.getBillById(

                userId,

                id

            );

        return res.status(200).json({

            success: true,

            message:
                "Detail tagihan berhasil diperoleh.",

            data: bill

        });

    } catch (error) {

        return handleBillError(
            error,
            res,
            next
        );
    }
}

// ============================================
// UBAH DATA DAN STATUS TAGIHAN
// PATCH /api/bills/:id
// REQ-F33, REQ-F36
// ============================================

async function updateBill(
    req,
    res,
    next
) {

    try {

        const userId = req.user.id;

        const {

            id,

            bill_name,

            amount,

            due_date,

            status,

            notes

        } = req.validatedData;

        const updatedData = {};

        // Mendukung perubahan sebagian data.

        if (bill_name !== undefined) {

            updatedData.bill_name =
                bill_name;
        }

        if (amount !== undefined) {

            updatedData.amount =
                amount;
        }

        if (due_date !== undefined) {

            updatedData.due_date =
                due_date;
        }

        if (status !== undefined) {

            updatedData.status =
                status;
        }

        // Nilai null diperbolehkan
        // untuk menghapus catatan tagihan.

        if (notes !== undefined) {

            updatedData.notes =
                notes;
        }

        // Perubahan status hanya memperbarui
        // tagihan, bukan melakukan pembayaran
        // atau membuat transaksi otomatis.

        const bill =
            await billService.updateBill(

                userId,

                id,

                updatedData

            );

        return res.status(200).json({

            success: true,

            message:
                "Tagihan berhasil diperbarui.",

            data: bill

        });

    } catch (error) {

        return handleBillError(
            error,
            res,
            next
        );
    }
}

// ============================================
// HAPUS TAGIHAN
// DELETE /api/bills/:id
// REQ-F34
// ============================================

async function deleteBill(
    req,
    res,
    next
) {

    try {

        const userId = req.user.id;

        const {
            id
        } = req.validatedData;

        const deletedBill =
            await billService.deleteBill(

                userId,

                id

            );

        return res.status(200).json({

            success: true,

            message:
                "Tagihan berhasil dihapus.",

            data: deletedBill

        });

    } catch (error) {

        return handleBillError(
            error,
            res,
            next
        );
    }
}

// ============================================
// EXPORT BILL CONTROLLER
// ============================================

module.exports = {

    createBill,

    getBills,

    getBillById,

    updateBill,

    deleteBill

};
