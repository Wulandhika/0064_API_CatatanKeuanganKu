
const express = require("express");

const { rateLimit } = require("express-rate-limit");

const authController = require(
    "../controllers/authController"
);

const authMiddleware = require(
    "../middlewares/authMiddleware"
);

const validate = require(
    "../middlewares/validate"
);

const {
    registerValidation,
    loginValidation,
    refreshValidation,
    logoutValidation
} = require("../validations/authValidation");

const router = express.Router();

// ============================================
// REGISTER RATE LIMITER
// Mencegah pendaftaran akun secara berlebihan
// ============================================

const registerLimiter = rateLimit({

    windowMs: 15 * 60 * 1000,

    limit: 20,

    standardHeaders: "draft-7",

    legacyHeaders: false,

    message: {

        success: false,

        message:
            "Terlalu banyak percobaan pendaftaran. Silakan coba kembali nanti.",

        code: "REGISTER_RATE_LIMIT"

    }

});

// ============================================
// LOGIN RATE LIMITER
// Mengurangi risiko brute force password
// ============================================

const loginLimiter = rateLimit({

    windowMs: 15 * 60 * 1000,

    limit: 20,

    standardHeaders: "draft-7",

    legacyHeaders: false,

    skipSuccessfulRequests: true,

    message: {

        success: false,

        message:
            "Terlalu banyak percobaan login. Silakan coba kembali nanti.",

        code: "LOGIN_RATE_LIMIT"

    }

});

// ============================================
// REFRESH TOKEN RATE LIMITER
// ============================================

const refreshLimiter = rateLimit({

    windowMs: 15 * 60 * 1000,

    limit: 60,

    standardHeaders: "draft-7",

    legacyHeaders: false,

    message: {

        success: false,

        message:
            "Terlalu banyak permintaan pembaruan token. Silakan coba kembali nanti.",

        code: "REFRESH_RATE_LIMIT"

    }

});

// ============================================
// MENCEGAH CACHE RESPONSE AUTENTIKASI
// ============================================

router.use((req, res, next) => {

    res.setHeader(
        "Cache-Control",
        "no-store"
    );

    res.setHeader(
        "Pragma",
        "no-cache"
    );

    return next();

});

// ============================================
// REGISTER PENGGUNA BARU
// POST /api/auth/register
// Akses: Publik
// REQ-F01
// ============================================

router.post(

    "/register",

    registerLimiter,

    registerValidation,

    validate,

    authController.register

);

// ============================================
// LOGIN PENGGUNA
// POST /api/auth/login
// Akses: Publik
// REQ-F02
// ============================================

router.post(

    "/login",

    loginLimiter,

    loginValidation,

    validate,

    authController.login

);

// ============================================
// REFRESH TOKEN
// POST /api/auth/refresh
// Akses: Refresh Token valid
// REQ-F03
// ============================================

router.post(

    "/refresh",

    refreshLimiter,

    refreshValidation,

    validate,

    authController.refresh

);

// ============================================
// LOGOUT PENGGUNA
// POST /api/auth/logout
// Akses: Sesi terautentikasi
// REQ-F04
// ============================================

router.post(

    "/logout",

    authMiddleware,

    logoutValidation,

    validate,

    authController.logout

);

// ============================================
// EXPORT ROUTER
// ============================================

module.exports = router;
