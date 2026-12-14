
const {
    validationResult,
    matchedData
} = require("express-validator");

// ============================================
// MIDDLEWARE VALIDASI INPUT
// ============================================

function validate(req, res, next) {

    const result = validationResult(req);

    // ========================================
    // PENANGANAN INPUT TIDAK VALID
    // ========================================

    if (!result.isEmpty()) {

        const errors = result
            .array({
                onlyFirstError: true
            })
            .map((error) => {

                return {

                    field:
                        error.path ||
                        error.param ||
                        "request",

                    message:
                        typeof error.msg === "string"
                            ? error.msg
                            : "Input tidak valid."

                };
            });

        return res.status(400).json({

            success: false,

            message: errors[0]?.message ||
                "Data yang dimasukkan tidak valid.",

            errors: errors

        });
    }

    // ========================================
    // MENGAMBIL DATA YANG SUDAH DIVALIDASI
    // ========================================

    req.validatedData = matchedData(req, {

        locations: [
            "body",
            "params",
            "query"
        ],

        includeOptionals: false,

        onlyValidData: true

    });

    // ========================================
    // LANJUT KE CONTROLLER
    // ========================================

    return next();
}

// ============================================
// EXPORT MIDDLEWARE
// ============================================

module.exports = validate;
