
const express = require("express");

const profileController = require(
    "../controllers/profileController"
);

const authMiddleware = require(
    "../middlewares/authMiddleware"
);

const validate = require(
    "../middlewares/validate"
);

const {
    updateProfileValidation
} = require("../validations/authValidation");

const router = express.Router();

// ============================================
// AUTENTIKASI SELURUH ENDPOINT PROFIL
// ============================================

router.use(authMiddleware);

// ============================================
// LIHAT PROFIL PENGGUNA
// GET /api/me
// REQ-F38
// ============================================

router.get(

    "/",

    profileController.getProfile

);

// ============================================
// UBAH PROFIL PENGGUNA
// PATCH /api/me
// REQ-F38
// ============================================

router.patch(

    "/",

    updateProfileValidation,

    validate,

    profileController.updateProfile

);

// ============================================
// EXPORT PROFILE ROUTER
// ============================================

module.exports = router;
