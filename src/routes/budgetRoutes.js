
const express = require("express");

const budgetController = require(
    "../controllers/budgetController"
);

const authMiddleware = require(
    "../middlewares/authMiddleware"
);

const validate = require(
    "../middlewares/validate"
);

const {
    createBudgetValidation,
    listBudgetValidation,
    detailBudgetValidation,
    updateBudgetValidation,
    deleteBudgetValidation
} = require("../validations/budgetValidation");

const router = express.Router();

// ============================================
// AUTENTIKASI SELURUH ENDPOINT ANGGARAN
// ============================================

router.use(authMiddleware);

// ============================================
// TAMBAH ANGGARAN
// POST /api/budgets
// REQ-F25
// ============================================

router.post(

    "/",

    createBudgetValidation,

    validate,

    budgetController.createBudget

);

// ============================================
// LIHAT DAFTAR, CARI, DAN FILTER ANGGARAN
// GET /api/budgets
// REQ-F26, REQ-F29, REQ-F30
// ============================================

router.get(

    "/",

    listBudgetValidation,

    validate,

    budgetController.getBudgets

);

// ============================================
// LIHAT DETAIL ANGGARAN
// GET /api/budgets/:id
// REQ-F26, REQ-F30
// ============================================

router.get(

    "/:id",

    detailBudgetValidation,

    validate,

    budgetController.getBudgetById

);

// ============================================
// UBAH ANGGARAN
// PATCH /api/budgets/:id
// REQ-F27
// ============================================

router.patch(

    "/:id",

    updateBudgetValidation,

    validate,

    budgetController.updateBudget

);

// ============================================
// HAPUS ANGGARAN
// DELETE /api/budgets/:id
// REQ-F28
// ============================================

router.delete(

    "/:id",

    deleteBudgetValidation,

    validate,

    budgetController.deleteBudget

);

// ============================================
// EXPORT BUDGET ROUTER
// ============================================

module.exports = router;
