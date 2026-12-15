
const express = require("express");

const categoryController = require(
    "../controllers/categoryController"
);

const authMiddleware = require(
    "../middlewares/authMiddleware"
);

const validate = require(
    "../middlewares/validate"
);

const {
    createCategoryValidation,
    listCategoryValidation,
    detailCategoryValidation,
    updateCategoryValidation,
    deleteCategoryValidation
} = require("../validations/categoryValidation");

const router = express.Router();

// ============================================
// AUTENTIKASI SELURUH ENDPOINT KATEGORI
// REQ-F05, REQ-F06, REQ-F17
// ============================================

// Semua operasi kategori hanya dapat
// dilakukan oleh pengguna yang sudah login.

router.use(authMiddleware);

// ============================================
// TAMBAH KATEGORI
// POST /api/categories
// REQ-F13
// ============================================

router.post(

    "/",

    createCategoryValidation,

    validate,

    categoryController.createCategory

);

// ============================================
// LIHAT DAFTAR, CARI, DAN FILTER KATEGORI
// GET /api/categories
// GET /api/categories?q=Makanan
// GET /api/categories?type=expense
// REQ-F14, REQ-F16
// ============================================

router.get(

    "/",

    listCategoryValidation,

    validate,

    categoryController.getCategories

);

// ============================================
// LIHAT DETAIL KATEGORI
// GET /api/categories/:id
// REQ-F14, REQ-F17
// ============================================

router.get(

    "/:id",

    detailCategoryValidation,

    validate,

    categoryController.getCategoryById

);

// ============================================
// UBAH KATEGORI
// PATCH /api/categories/:id
// REQ-F15, REQ-F17
// ============================================

router.patch(

    "/:id",

    updateCategoryValidation,

    validate,

    categoryController.updateCategory

);

// ============================================
// HAPUS KATEGORI
// DELETE /api/categories/:id
// REQ-F15, REQ-F17, REQ-F18
// ============================================

router.delete(

    "/:id",

    deleteCategoryValidation,

    validate,

    categoryController.deleteCategory

);

// ============================================
// EXPORT CATEGORY ROUTER
// ============================================

module.exports = router;
