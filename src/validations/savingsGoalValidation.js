
const {
    body,
    param,
    query
} = require("express-validator");

const {
    validateUserId
} = require("../utils/token");

// ============================================
// KONSTANTA TARGET TABUNGAN
// ============================================

const MAX_NAME_LENGTH = 100;

const CREATE_FIELDS = [

    "goal_name",

    "target_amount",

    "target_date"

];

const UPDATE_FIELDS = [

    "goal_name",

    "target_amount",

    "current_amount",

    "target_date"

];

// ============================================
// NORMALISASI NAMA TARGET
// ============================================

function normalizeName(value) {

    return value
        .trim()
        .replace(/\s+/gu, " ");
}

// ============================================
// VALIDASI REQUEST BODY
// ============================================

function validateBodyFields(
    isCreate = false
) {

    return body().custom((value) => {

        if (
            !value ||
            typeof value !== "object" ||
            Array.isArray(value)
        ) {

            throw new Error(
                "Data target tabungan tidak valid."
            );
        }

        const fields = Object.keys(value);

        if (fields.length === 0) {

            throw new Error(
                "Data target tabungan wajib diisi."
            );
        }

        const allowedFields = isCreate

            ? CREATE_FIELDS

            : UPDATE_FIELDS;

        if (
            fields.some(
                field => !allowedFields.includes(field)
            )
        ) {

            throw new Error(
                "Terdapat field target tabungan yang tidak diizinkan."
            );
        }

        if (
            isCreate &&
            (
                !Object.hasOwn(value, "goal_name") ||
                !Object.hasOwn(value, "target_amount")
            )
        ) {

            throw new Error(
                "Nama dan nominal target tabungan wajib diisi."
            );
        }

        return true;
    });
}

// ============================================
// VALIDASI ID TARGET TABUNGAN
// Mendukung BIGINT PostgreSQL
// ============================================

function savingsGoalIdValidation() {

    return param("id")

        .isString()

        .withMessage(
            "ID target tabungan tidak valid."
        )

        .bail()

        .custom((value) => {

            try {

                validateUserId(value);

                return true;

            } catch {

                throw new Error(
                    "ID target tabungan tidak valid."
                );
            }
        });
}

// ============================================
// VALIDASI NAMA TARGET TABUNGAN
// ============================================

function goalNameValidation(
    isOptional = false
) {

    const validator = body("goal_name");

    if (isOptional) {

        validator.optional();
    }

    return validator

        .isString()

        .withMessage(
            "Nama target tabungan harus berupa teks."
        )

        .bail()

        .customSanitizer(normalizeName)

        .notEmpty()

        .withMessage(
            "Nama target tabungan wajib diisi."
        )

        .bail()

        .isLength({
            max: MAX_NAME_LENGTH
        })

        .withMessage(
            "Nama target tabungan maksimal 100 karakter."
        )

        .bail()

        .custom((value) => {

            if (!/[\p{L}\p{N}]/u.test(value)) {

                throw new Error(
                    "Nama target tabungan harus mengandung huruf atau angka."
                );
            }

            if (/[\p{Cc}\p{Cf}]/u.test(value)) {

                throw new Error(
                    "Nama target tabungan mengandung karakter tidak valid."
                );
            }

            return true;
        });
}

// ============================================
// VALIDASI NOMINAL TARGET DAN TERKUMPUL
// DECIMAL(15,2)
// ============================================

function moneyValidation(
    field,
    label,
    allowZero = false,
    isOptional = false
) {

    const validator = body(field);

    if (isOptional) {

        validator.optional();
    }

    return validator

        .custom((value) => {

            if (
                typeof value !== "number" &&
                typeof value !== "string"
            ) {

                throw new Error(
                    `${label} harus berupa angka.`
                );
            }

            const amount = String(value);

            // Maksimal 13 digit bilangan bulat
            // dan 2 digit desimal.

            if (
                !/^\d{1,13}(\.\d{1,2})?$/.test(amount)
            ) {

                throw new Error(
                    `${label} tidak valid atau melebihi batas maksimal.`
                );
            }

            const numericAmount =
                Number(amount);

            if (
                !Number.isFinite(numericAmount)
            ) {

                throw new Error(
                    `${label} tidak valid.`
                );
            }

            if (
                !allowZero &&
                numericAmount <= 0
            ) {

                throw new Error(
                    `${label} harus lebih dari nol.`
                );
            }

            if (
                allowZero &&
                numericAmount < 0
            ) {

                throw new Error(
                    `${label} tidak boleh negatif.`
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
// VALIDASI TANGGAL TARGET
// ============================================

function isValidDate(value) {

    if (
        typeof value !== "string" ||
        !/^\d{4}-\d{2}-\d{2}$/.test(value) ||
        value.startsWith("0000")
    ) {

        return false;
    }

    const date = new Date(
        `${value}T00:00:00.000Z`
    );

    if (Number.isNaN(date.getTime())) {

        return false;
    }

    return (
        date.toISOString().slice(0, 10) === value
    );
}

// ============================================
// VALIDASI TANGGAL TARGET OPSIONAL
// ============================================

function targetDateValidation() {

    return body("target_date")

        .optional()

        .custom((value) => {

            // Target tabungan tidak wajib
            // memiliki tanggal tujuan.

            if (
                value === null ||
                value === ""
            ) {

                return true;
            }

            if (!isValidDate(value)) {

                throw new Error(
                    "Tanggal target tidak valid. Gunakan format YYYY-MM-DD."
                );
            }

            return true;
        })

        .bail()

        .customSanitizer((value) => {

            if (
                value === null ||
                value === ""
            ) {

                return null;
            }

            return value;
        });
}

// ============================================
// VALIDASI TAMBAH TARGET TABUNGAN
// POST /api/savings-goals
// REQ-F19
// ============================================

const createSavingsGoalValidation = [

    validateBodyFields(true),

    goalNameValidation(),

    moneyValidation(

        "target_amount",

        "Nominal target",

        false,

        false

    ),

    targetDateValidation()

];

// ============================================
// VALIDASI DAFTAR DAN PENCARIAN
// GET /api/savings-goals
// REQ-F20, REQ-F23
// ============================================

const listSavingsGoalValidation = [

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
            "Kata kunci pencarian maksimal 100 karakter."
        )

        .bail()

        .custom((value) => {

            if (/[\p{Cc}\p{Cf}]/u.test(value)) {

                throw new Error(
                    "Kata kunci mengandung karakter tidak valid."
                );
            }

            return true;
        })

];

// ============================================
// VALIDASI DETAIL TARGET TABUNGAN
// GET /api/savings-goals/:id
// ============================================

const detailSavingsGoalValidation = [

    savingsGoalIdValidation()

];

// ============================================
// VALIDASI UBAH TARGET TABUNGAN
// PATCH /api/savings-goals/:id
// REQ-F21, REQ-F24
// ============================================

const updateSavingsGoalValidation = [

    savingsGoalIdValidation(),

    validateBodyFields(),

    goalNameValidation(true),

    moneyValidation(

        "target_amount",

        "Nominal target",

        false,

        true

    ),

    moneyValidation(

        "current_amount",

        "Nominal terkumpul",

        true,

        true

    ),

    targetDateValidation()

];

// ============================================
// VALIDASI HAPUS TARGET TABUNGAN
// DELETE /api/savings-goals/:id
// REQ-F22
// ============================================

const deleteSavingsGoalValidation = [

    savingsGoalIdValidation()

];

// ============================================
// EXPORT VALIDATION
// ============================================

module.exports = {

    createSavingsGoalValidation,

    listSavingsGoalValidation,

    detailSavingsGoalValidation,

    updateSavingsGoalValidation,

    deleteSavingsGoalValidation

};
