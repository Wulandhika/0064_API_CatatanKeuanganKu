
const express = require("express");

const savingsGoalController = require(
    "../controllers/savingsGoalController"
);

const authMiddleware = require(
    "../middlewares/authMiddleware"
);

const validate = require(
    "../middlewares/validate"
);

const {
    createSavingsGoalValidation,
    listSavingsGoalValidation,
    detailSavingsGoalValidation,
    updateSavingsGoalValidation,
    deleteSavingsGoalValidation
} = require("../validations/savingsGoalValidation");

const router = express.Router();

// ============================================
// AUTENTIKASI SELURUH ENDPOINT TARGET TABUNGAN
// ============================================

router.use(authMiddleware);

// ============================================
// TAMBAH TARGET TABUNGAN
// POST /api/savings-goals
// REQ-F19
// ============================================

router.post(

    "/",

    createSavingsGoalValidation,

    validate,

    savingsGoalController.createSavingsGoal

);

// ============================================
// LIHAT DAFTAR DAN CARI TARGET TABUNGAN
// GET /api/savings-goals
// REQ-F20, REQ-F23
// ============================================

router.get(

    "/",

    listSavingsGoalValidation,

    validate,

    savingsGoalController.getSavingsGoals

);

// ============================================
// LIHAT DETAIL TARGET TABUNGAN
// GET /api/savings-goals/:id
// REQ-F20
// ============================================

router.get(

    "/:id",

    detailSavingsGoalValidation,

    validate,

    savingsGoalController.getSavingsGoalById

);

// ============================================
// UBAH TARGET DAN PROGRES TABUNGAN
// PATCH /api/savings-goals/:id
// REQ-F21, REQ-F24
// ============================================

router.patch(

    "/:id",

    updateSavingsGoalValidation,

    validate,

    savingsGoalController.updateSavingsGoal

);

// ============================================
// HAPUS TARGET TABUNGAN
// DELETE /api/savings-goals/:id
// REQ-F22
// ============================================

router.delete(

    "/:id",

    deleteSavingsGoalValidation,

    validate,

    savingsGoalController.deleteSavingsGoal

);

// ============================================
// EXPORT SAVINGS GOAL ROUTER
// ============================================

module.exports = router;
