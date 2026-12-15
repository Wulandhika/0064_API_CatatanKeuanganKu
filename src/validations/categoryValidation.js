
const {
    body,
    param,
    query
} = require("express-validator");

const {
    validateUserId
} = require("../utils/token");

// ============================================
// KONSTANTA VALIDASI KATEGORI
// ============================================

const MAX_NAME_LENGTH = 80;

const CATEGORY_TYPES = [
    "income",
    "expense"
];

// ============================================
// NORMALISASI NAMA KATEGORI
// ============================================

function normalizeName(value) {

    return value
        .trim()
        .replace(/\s+/gu, " ");
}

// ============================================
// VALIDASI FIELD REQUEST BODY
// ============================================

function validateBodyFields(requireFields = false) {

    return body().custom((value) => {

        if (
            !value ||
            typeof value !== "object" ||
            Array.isArray(value)
        ) {

            throw new Error(
                "Data kategori tidak valid."
            );
        }

        const allowedFields = [
            "name",
            "type"
        ];

        const submittedFields =
            Object.keys(value);

        if (submittedFields.length === 0) {

            throw new Error(
                "Data kategori wajib diisi."
            );
        }

        const invalidFields =
            submittedFields.filter((field) => {

                return !allowedFields.includes(
                    field
                );
            });

        if (invalidFields.length > 0) {

            throw new Error(
                "Data kategori hanya boleh berisi nama dan tipe."
            );
        }

        if (
            requireFields &&
            (
                !Object.hasOwn(value, "name") ||
                !Object.hasOwn(value, "type")
            )
        ) {

            throw new Error(
                "Nama dan tipe kategori wajib diisi."
            );
        }

        return true;
    });
}

// ============================================
// VALIDASI ID KATEGORI
// Mendukung BIGINT PostgreSQL
// ============================================

function categoryIdValidation() {

    return param("id")

        .isString()
        .withMessage(
            "ID kategori tidak valid."
        )
        .bail()

        .custom((value) => {

            try {

                validateUserId(value);

                return true;

            } catch {

                throw new Error(
                    "ID kategori tidak valid."
                );
            }
        });
}

// ============================================
// VALIDASI NAMA KATEGORI
// ============================================

function categoryNameValidation(
    isOptional = false
) {

    const validator = body("name");

    if (isOptional) {

        validator.optional();
    }

    return validator

        .isString()
        .withMessage(
            "Nama kategori harus berupa teks."
        )
        .bail()

        .customSanitizer(normalizeName)

        .notEmpty()
        .withMessage(
            "Nama kategori wajib diisi."
        )
        .bail()

        .isLength({
            max: MAX_NAME_LENGTH
        })
        .withMessage(
            "Nama kategori maksimal 80 karakter."
        )
        .bail()

        .custom((value) => {

            if (!/[\p{L}\p{N}]/u.test(value)) {

                throw new Error(
                    "Nama kategori harus mengandung huruf atau angka."
                );
            }

            if (/[\p{Cc}\p{Cf}]/u.test(value)) {

                throw new Error(
                    "Nama kategori mengandung karakter yang tidak valid."
                );
            }

            return true;
        });
}

// ============================================
// VALIDASI TIPE KATEGORI
// ============================================

function categoryTypeValidation(
    isOptional = false
) {

    const validator = body("type");

    if (isOptional) {

        validator.optional();
    }

    return validator

        .isString()
        .withMessage(
            "Tipe kategori harus berupa teks."
        )
        .bail()

        .trim()

        .customSanitizer((value) => {

            return value.toLowerCase();
        })

        .isIn(CATEGORY_TYPES)
        .withMessage(
            "Tipe kategori harus income atau expense."
        );
}

// ============================================
// VALIDASI TAMBAH KATEGORI
// POST /api/categories
// REQ-F13
// ============================================

const createCategoryValidation = [

    validateBodyFields(true),

    categoryNameValidation(),

    categoryTypeValidation()

];

// ============================================
// VALIDASI DAFTAR DAN PENCARIAN KATEGORI
// GET /api/categories
// REQ-F14, REQ-F16
// ============================================

const listCategoryValidation = [

    query("q")

        .optional()

        .isString()
        .withMessage(
            "Kata kunci pencarian harus berupa teks."
        )
        .bail()

        .customSanitizer(normalizeName)

        .isLength({
            max: MAX_NAME_LENGTH
        })
        .withMessage(
            "Kata kunci pencarian maksimal 80 karakter."
        )
        .bail()

        .custom((value) => {

            if (/[\p{Cc}\p{Cf}]/u.test(value)) {

                throw new Error(
                    "Kata kunci mengandung karakter yang tidak valid."
                );
            }

            return true;
        }),

    query("type")

        .optional()

        .isString()
        .withMessage(
            "Filter tipe kategori tidak valid."
        )
        .bail()

        .trim()

        .customSanitizer((value) => {

            return value.toLowerCase();
        })

        .isIn(CATEGORY_TYPES)
        .withMessage(
            "Filter kategori harus income atau expense."
        )

];

// ============================================
// VALIDASI DETAIL KATEGORI
// GET /api/categories/:id
// ============================================

const detailCategoryValidation = [

    categoryIdValidation()

];

// ============================================
// VALIDASI UBAH KATEGORI
// PATCH /api/categories/:id
// REQ-F15
// ============================================

const updateCategoryValidation = [

    categoryIdValidation(),

    validateBodyFields(),

    categoryNameValidation(true),

    categoryTypeValidation(true)

];

// ============================================
// VALIDASI HAPUS KATEGORI
// DELETE /api/categories/:id
// REQ-F15, REQ-F18
// ============================================

const deleteCategoryValidation = [

    categoryIdValidation()

];

// ============================================
// EXPORT VALIDATION
// ============================================

module.exports = {

    createCategoryValidation,

    listCategoryValidation,

    detailCategoryValidation,

    updateCategoryValidation,

    deleteCategoryValidation

};
