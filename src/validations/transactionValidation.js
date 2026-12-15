
const {
    body,
    param,
    query
} = require("express-validator");

const {
    validateUserId
} = require("../utils/token");

// ============================================
// KONSTANTA TRANSAKSI
// ============================================

const MAX_DESCRIPTION_LENGTH = 255;

const ALLOWED_FIELDS = [
    "category_id",
    "amount",
    "transaction_date",
    "description"
];

const REQUIRED_FIELDS = [
    "category_id",
    "amount",
    "transaction_date"
];

// ============================================
// VALIDASI REQUEST BODY
// ============================================

function validateBodyFields(requireFields = false) {

    return body().custom((value) => {

        if (
            !value ||
            typeof value !== "object" ||
            Array.isArray(value)
        ) {
            throw new Error(
                "Data transaksi tidak valid."
            );
        }

        const fields = Object.keys(value);

        if (fields.length === 0) {

            throw new Error(
                "Data transaksi wajib diisi."
            );
        }

        if (
            fields.some(
                field => !ALLOWED_FIELDS.includes(field)
            )
        ) {

            throw new Error(
                "Terdapat field transaksi yang tidak diizinkan."
            );
        }

        if (
            requireFields &&
            REQUIRED_FIELDS.some(
                field => !Object.hasOwn(value, field)
            )
        ) {

            throw new Error(
                "Kategori, nominal, dan tanggal transaksi wajib diisi."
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
// VALIDASI TANGGAL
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
// VALIDASI ID TRANSAKSI
// ============================================

function transactionIdValidation() {

    return param("id")

        .custom(isValidId)

        .withMessage(
            "ID transaksi tidak valid."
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
// VALIDASI NOMINAL TRANSAKSI
// DECIMAL(15,2)
// ============================================

function amountValidation(
    isOptional = false
) {

    const validator = body("amount");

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
                    "Nominal transaksi harus berupa angka."
                );
            }

            const amount = String(value);

            // Maksimal 13 digit bilangan bulat
            // dan 2 digit desimal.

            if (
                !/^\d{1,13}(\.\d{1,2})?$/.test(amount)
            ) {

                throw new Error(
                    "Format nominal tidak valid atau melebihi batas maksimal."
                );
            }

            if (Number(amount) <= 0) {

                throw new Error(
                    "Nominal transaksi harus lebih dari nol."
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
// VALIDASI TANGGAL TRANSAKSI
// ============================================

function transactionDateValidation(
    isOptional = false
) {

    const validator = body("transaction_date");

    if (isOptional) {

        validator.optional();
    }

    return validator

        .custom(isValidDate)

        .withMessage(
            "Tanggal transaksi tidak valid. Gunakan format YYYY-MM-DD."
        );
}

// ============================================
// VALIDASI DESKRIPSI OPSIONAL
// ============================================

function descriptionValidation() {

    return body("description")

        .optional()

        .custom((value) => {

            if (value === null) {

                return true;
            }

            if (typeof value !== "string") {

                throw new Error(
                    "Deskripsi transaksi harus berupa teks."
                );
            }

            if (
                [...value.trim()].length >
                MAX_DESCRIPTION_LENGTH
            ) {

                throw new Error(
                    "Deskripsi maksimal 255 karakter."
                );
            }

            if (/[\p{Cc}\p{Cf}]/u.test(value)) {

                throw new Error(
                    "Deskripsi mengandung karakter yang tidak valid."
                );
            }

            return true;
        })

        .bail()

        .customSanitizer((value) => {

            if (value === null) {

                return null;
            }

            return value.trim() || null;
        });
}

// ============================================
// VALIDASI TAMBAH TRANSAKSI
// POST /api/transactions
// REQ-F07
// ============================================

const createTransactionValidation = [

    validateBodyFields(true),

    categoryIdValidation(),

    amountValidation(),

    transactionDateValidation(),

    descriptionValidation()

];

// ============================================
// VALIDASI DAFTAR DAN PENCARIAN TRANSAKSI
// GET /api/transactions
// REQ-F08, REQ-F11
// ============================================

const listTransactionValidation = [

    // Pencarian berdasarkan deskripsi.

    query("q")

        .optional()

        .isString()

        .withMessage(
            "Kata kunci pencarian harus berupa teks."
        )

        .bail()

        .trim()

        .isLength({
            max: MAX_DESCRIPTION_LENGTH
        })

        .withMessage(
            "Kata kunci maksimal 255 karakter."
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

    // Filter berdasarkan tipe kategori.

    query("type")

        .optional()

        .isString()

        .withMessage(
            "Filter tipe transaksi tidak valid."
        )

        .bail()

        .trim()

        .customSanitizer(
            value => value.toLowerCase()
        )

        .isIn(["income", "expense"])

        .withMessage(
            "Tipe transaksi harus income atau expense."
        ),

    // Filter berdasarkan bulan.

    query("month")

        .optional()

        .isString()

        .bail()

        .isInt({
            min: 1,
            max: 12
        })

        .withMessage(
            "Bulan harus bernilai 1 sampai 12."
        )

        .bail()

        .toInt()

        .custom((value, { req }) => {

            if (req.query.year === undefined) {

                throw new Error(
                    "Tahun wajib diisi jika menggunakan filter bulan."
                );
            }

            return true;
        }),

    // Filter berdasarkan tahun.

    query("year")

        .optional()

        .isString()

        .bail()

        .isInt({
            min: 1,
            max: 9999
        })

        .withMessage(
            "Tahun tidak valid."
        )

        .bail()

        .toInt(),

    // Filter tanggal awal.

    query("start_date")

        .optional()

        .custom(isValidDate)

        .withMessage(
            "Tanggal awal tidak valid."
        ),

    // Filter tanggal akhir.

    query("end_date")

        .optional()

        .custom(isValidDate)

        .withMessage(
            "Tanggal akhir tidak valid."
        )

        .bail()

        .custom((value, { req }) => {

            const startDate =
                req.query.start_date;

            if (
                isValidDate(startDate) &&
                value < startDate
            ) {

                throw new Error(
                    "Tanggal akhir tidak boleh sebelum tanggal awal."
                );
            }

            return true;
        })

];

// ============================================
// VALIDASI DETAIL TRANSAKSI
// GET /api/transactions/:id
// REQ-F08
// ============================================

const detailTransactionValidation = [

    transactionIdValidation()

];

// ============================================
// VALIDASI UBAH TRANSAKSI
// PATCH /api/transactions/:id
// REQ-F09
// ============================================

const updateTransactionValidation = [

    transactionIdValidation(),

    validateBodyFields(),

    categoryIdValidation(true),

    amountValidation(true),

    transactionDateValidation(true),

    descriptionValidation()

];

// ============================================
// VALIDASI HAPUS TRANSAKSI
// DELETE /api/transactions/:id
// REQ-F10
// ============================================

const deleteTransactionValidation = [

    transactionIdValidation()

];

// ============================================
// EXPORT VALIDATION
// ============================================

module.exports = {

    createTransactionValidation,

    listTransactionValidation,

    detailTransactionValidation,

    updateTransactionValidation,

    deleteTransactionValidation

};
