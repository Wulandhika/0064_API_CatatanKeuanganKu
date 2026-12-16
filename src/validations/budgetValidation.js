
const {
    body,
    param,
    query
} = require("express-validator");

const {
    validateUserId
} = require("../utils/token");

// ============================================
// KONSTANTA ANGGARAN
// ============================================

const ALLOWED_FIELDS = [
    "category_id",
    "limit_amount",
    "month",
    "year"
];

const MIN_YEAR = 1900;
const MAX_YEAR = 9999;

// ============================================
// VALIDASI REQUEST BODY
// ============================================

function validateBodyFields(isCreate = false) {

    return body().custom((value) => {

        if (
            !value ||
            typeof value !== "object" ||
            Array.isArray(value)
        ) {

            throw new Error(
                "Data anggaran tidak valid."
            );
        }

        const fields = Object.keys(value);

        if (fields.length === 0) {

            throw new Error(
                "Data anggaran wajib diisi."
            );
        }

        if (
            fields.some(
                field => !ALLOWED_FIELDS.includes(field)
            )
        ) {

            throw new Error(
                "Terdapat field anggaran yang tidak diizinkan."
            );
        }

        if (
            isCreate &&
            ALLOWED_FIELDS.some(
                field => !Object.hasOwn(value, field)
            )
        ) {

            throw new Error(
                "Kategori, nominal anggaran, bulan, dan tahun wajib diisi."
            );
        }

        return true;
    });
}

// ============================================
// VALIDASI BIGINT ID
// ============================================

function isValidId(value) {

    if (
        typeof value !== "string" &&
        typeof value !== "number"
    ) {

        return false;
    }

    try {

        validateUserId(value);

        return true;

    } catch {

        return false;
    }
}

// ============================================
// VALIDASI ID ANGGARAN
// ============================================

function budgetIdValidation() {

    return param("id")

        .custom(isValidId)

        .withMessage(
            "ID anggaran tidak valid."
        )

        .bail()

        .customSanitizer(
            value => String(value)
        );
}

// ============================================
// VALIDASI ID KATEGORI
// ============================================

function categoryIdValidation(
    isOptional = false
) {

    const validator = body("category_id");

    if (isOptional) {

        validator.optional();
    }

    return validator

        .custom(isValidId)

        .withMessage(
            "ID kategori tidak valid."
        )

        .bail()

        .customSanitizer(
            value => String(value)
        );
}

// ============================================
// VALIDASI NOMINAL ANGGARAN
// DECIMAL(15,2)
// ============================================

function limitAmountValidation(
    isOptional = false
) {

    const validator = body("limit_amount");

    if (isOptional) {

        validator.optional();
    }

    return validator

        .custom((value) => {

            if (
                typeof value !== "string" &&
                typeof value !== "number"
            ) {

                throw new Error(
                    "Nominal anggaran harus berupa angka."
                );
            }

            const amount = String(value);

            if (
                !/^\d{1,13}(\.\d{1,2})?$/.test(amount)
            ) {

                throw new Error(
                    "Format nominal anggaran tidak valid atau melebihi batas maksimal."
                );
            }

            if (Number(amount) <= 0) {

                throw new Error(
                    "Nominal anggaran harus lebih dari nol."
                );
            }

            return true;
        })

        .bail()

        .customSanitizer(
            value => String(value)
        );
}

// ============================================
// VALIDASI BILANGAN BULAT
// ============================================

function isValidInteger(value, min, max) {

    if (
        typeof value !== "string" &&
        typeof value !== "number"
    ) {

        return false;
    }

    if (!/^\d+$/.test(String(value))) {

        return false;
    }

    const number = Number(value);

    return (
        Number.isSafeInteger(number) &&
        number >= min &&
        number <= max
    );
}

// ============================================
// VALIDASI BULAN ANGGARAN
// ============================================

function monthValidation(
    isOptional = false
) {

    const validator = body("month");

    if (isOptional) {

        validator.optional();
    }

    return validator

        .custom(
            value => isValidInteger(value, 1, 12)
        )

        .withMessage(
            "Bulan anggaran harus bernilai 1 sampai 12."
        )

        .bail()

        .customSanitizer(
            value => Number(value)
        );
}

// ============================================
// VALIDASI TAHUN ANGGARAN
// ============================================

function yearValidation(
    isOptional = false
) {

    const validator = body("year");

    if (isOptional) {

        validator.optional();
    }

    return validator

        .custom(
            value => isValidInteger(
                value,
                MIN_YEAR,
                MAX_YEAR
            )
        )

        .withMessage(
            "Tahun anggaran harus bernilai 1900 sampai 9999."
        )

        .bail()

        .customSanitizer(
            value => Number(value)
        );
}

// ============================================
// VALIDASI TAMBAH ANGGARAN
// POST /api/budgets
// REQ-F25
// ============================================

const createBudgetValidation = [

    validateBodyFields(true),

    categoryIdValidation(),

    limitAmountValidation(),

    monthValidation(),

    yearValidation()

];

// ============================================
// VALIDASI DAFTAR, SEARCH, DAN FILTER
// GET /api/budgets
// REQ-F26, REQ-F29
// ============================================

const listBudgetValidation = [

    // Pencarian berdasarkan nama kategori.

    query("q")

        .optional()

        .isString()

        .withMessage(
            "Kata kunci pencarian harus berupa teks."
        )

        .bail()

        .trim()

        .isLength({
            max: 80
        })

        .withMessage(
            "Kata kunci pencarian maksimal 80 karakter."
        )

        .bail()

        .custom((value) => {

            if (/[\p{Cc}\p{Cf}]/u.test(value)) {

                throw new Error(
                    "Kata kunci mengandung karakter tidak valid."
                );
            }

            return true;
        }),

    // Filter berdasarkan kategori.

    query("category_id")

        .optional()

        .custom(isValidId)

        .withMessage(
            "Filter ID kategori tidak valid."
        )

        .bail()

        .customSanitizer(
            value => String(value)
        ),

    // Filter berdasarkan bulan.

    query("month")

        .optional()

        .custom(
            value => isValidInteger(value, 1, 12)
        )

        .withMessage(
            "Filter bulan harus bernilai 1 sampai 12."
        )

        .bail()

        .customSanitizer(
            value => Number(value)
        ),

    // Filter berdasarkan tahun.

    query("year")

        .optional()

        .custom(
            value => isValidInteger(
                value,
                MIN_YEAR,
                MAX_YEAR
            )
        )

        .withMessage(
            "Filter tahun harus bernilai 1900 sampai 9999."
        )

        .bail()

        .customSanitizer(
            value => Number(value)
        )

];

// ============================================
// VALIDASI DETAIL ANGGARAN
// GET /api/budgets/:id
// ============================================

const detailBudgetValidation = [

    budgetIdValidation()

];

// ============================================
// VALIDASI UBAH ANGGARAN
// PATCH /api/budgets/:id
// REQ-F27
// ============================================

const updateBudgetValidation = [

    budgetIdValidation(),

    validateBodyFields(),

    categoryIdValidation(true),

    limitAmountValidation(true),

    monthValidation(true),

    yearValidation(true)

];

// ============================================
// VALIDASI HAPUS ANGGARAN
// DELETE /api/budgets/:id
// REQ-F28
// ============================================

const deleteBudgetValidation = [

    budgetIdValidation()

];

// ============================================
// EXPORT VALIDATION
// ============================================

module.exports = {

    createBudgetValidation,

    listBudgetValidation,

    detailBudgetValidation,

    updateBudgetValidation,

    deleteBudgetValidation

};
