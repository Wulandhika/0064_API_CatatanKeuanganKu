const { query } = require("express-validator");

// ============================================
// KONSTANTA PERIODE
// ============================================

const MIN_YEAR = 1900;
const MAX_YEAR = 9999;

const ALLOWED_QUERY_FIELDS = [
    "month",
    "year"
];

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
// VALIDASI QUERY DASHBOARD
// ============================================

function validateDashboardQuery() {

    return query().custom((value) => {

        const fields = Object.keys(value || {});

        // Dashboard hanya menerima parameter
        // bulan dan tahun.

        if (
            fields.some(
                field =>
                    !ALLOWED_QUERY_FIELDS.includes(field)
            )
        ) {

            throw new Error(
                "Terdapat parameter dashboard yang tidak diizinkan."
            );
        }

        const hasMonth =
            value.month !== undefined;

        const hasYear =
            value.year !== undefined;

        // Bulan dan tahun harus dikirim bersamaan.
        // Jika keduanya tidak dikirim, service
        // menggunakan periode bulan berjalan.

        if (hasMonth !== hasYear) {

            throw new Error(
                "Bulan dan tahun harus diisi secara bersamaan."
            );
        }

        return true;
    });
}

// ============================================
// VALIDASI DASHBOARD
// GET /api/dashboard
// REQ-F37, REQ-F39
// ============================================

const dashboardValidation = [

    validateDashboardQuery(),

    // ========================================
    // VALIDASI BULAN
    // ========================================

    query("month")

        .optional()

        .custom(
            value => isValidInteger(value, 1, 12)
        )

        .withMessage(
            "Bulan dashboard harus bernilai 1 sampai 12."
        )

        .bail()

        .customSanitizer(
            value => Number(value)
        ),

    // ========================================
    // VALIDASI TAHUN
    // ========================================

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
            "Tahun dashboard harus bernilai 1900 sampai 9999."
        )

        .bail()

        .customSanitizer(
            value => Number(value)
        )

];

// ============================================
// EXPORT DASHBOARD VALIDATION
// ============================================

module.exports = {

    dashboardValidation

};