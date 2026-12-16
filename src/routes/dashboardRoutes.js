
const express = require("express");

const dashboardController = require(
    "../controllers/dashboardController"
);

const authMiddleware = require(
    "../middlewares/authMiddleware"
);

const validate = require(
    "../middlewares/validate"
);

const {
    dashboardValidation
} = require("../validations/dashboardValidation");

const router = express.Router();

// ============================================
// AUTENTIKASI ENDPOINT DASHBOARD
// ============================================

router.use(authMiddleware);

// ============================================
// LIHAT RINGKASAN DASHBOARD
// GET /api/dashboard
// REQ-F37, REQ-F39
// ============================================

router.get(

    "/",

    dashboardValidation,

    validate,

    dashboardController.getDashboard

);

// ============================================
// EXPORT DASHBOARD ROUTER
// ============================================

module.exports = router;
