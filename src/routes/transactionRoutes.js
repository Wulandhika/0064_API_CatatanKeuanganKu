
const express = require("express");

const transactionController = require(
    "../controllers/transactionController"
);

const authMiddleware = require(
    "../middlewares/authMiddleware"
);

const validate = require(
    "../middlewares/validate"
);

const {
    createTransactionValidation,
    listTransactionValidation,
    detailTransactionValidation,
    updateTransactionValidation,
    deleteTransactionValidation
} = require("../validations/transactionValidation");

const router = express.Router();

// ============================================
// AUTENTIKASI SELURUH ENDPOINT TRANSAKSI
// ============================================

// Seluruh operasi transaksi hanya dapat
// dilakukan oleh pengguna yang sudah login.

router.use(authMiddleware);

// ============================================
// TAMBAH TRANSAKSI
// POST /api/transactions
// REQ-F07
// ============================================

router.post(

    "/",

    createTransactionValidation,

    validate,

    transactionController.createTransaction

);

// ============================================
// LIHAT DAFTAR, CARI, DAN FILTER TRANSAKSI
// GET /api/transactions
// REQ-F08, REQ-F11
// ============================================

router.get(

    "/",

    listTransactionValidation,

    validate,

    transactionController.getTransactions

);

// ============================================
// LIHAT DETAIL TRANSAKSI
// GET /api/transactions/:id
// REQ-F08
// ============================================

router.get(

    "/:id",

    detailTransactionValidation,

    validate,

    transactionController.getTransactionById

);

// ============================================
// UBAH TRANSAKSI
// PATCH /api/transactions/:id
// REQ-F09
// ============================================

router.patch(

    "/:id",

    updateTransactionValidation,

    validate,

    transactionController.updateTransaction

);

// ============================================
// HAPUS TRANSAKSI
// DELETE /api/transactions/:id
// REQ-F10
// ============================================

router.delete(

    "/:id",

    deleteTransactionValidation,

    validate,

    transactionController.deleteTransaction

);

// ============================================
// EXPORT TRANSACTION ROUTER
// ============================================

module.exports = router;
