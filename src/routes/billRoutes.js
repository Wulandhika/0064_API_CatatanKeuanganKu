
const express = require("express");

const billController = require(
    "../controllers/billController"
);

const authMiddleware = require(
    "../middlewares/authMiddleware"
);

const validate = require(
    "../middlewares/validate"
);

const {
    createBillValidation,
    listBillValidation,
    detailBillValidation,
    updateBillValidation,
    deleteBillValidation
} = require("../validations/billValidation");

const router = express.Router();

// ============================================
// AUTENTIKASI SELURUH ENDPOINT TAGIHAN
// ============================================

router.use(authMiddleware);

// ============================================
// TAMBAH TAGIHAN
// POST /api/bills
// REQ-F31
// ============================================

router.post(

    "/",

    createBillValidation,

    validate,

    billController.createBill

);

// ============================================
// LIHAT DAFTAR, SEARCH, DAN FILTER TAGIHAN
// GET /api/bills
// REQ-F32, REQ-F35
// ============================================

router.get(

    "/",

    listBillValidation,

    validate,

    billController.getBills

);

// ============================================
// LIHAT DETAIL TAGIHAN
// GET /api/bills/:id
// REQ-F32
// ============================================

router.get(

    "/:id",

    detailBillValidation,

    validate,

    billController.getBillById

);

// ============================================
// UBAH DATA DAN STATUS TAGIHAN
// PATCH /api/bills/:id
// REQ-F33, REQ-F36
// ============================================

router.patch(

    "/:id",

    updateBillValidation,

    validate,

    billController.updateBill

);

// ============================================
// HAPUS TAGIHAN
// DELETE /api/bills/:id
// REQ-F34
// ============================================

router.delete(

    "/:id",

    deleteBillValidation,

    validate,

    billController.deleteBill

);

// ============================================
// EXPORT BILL ROUTER
// ============================================

module.exports = router;
