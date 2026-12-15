
const { body } = require("express-validator");

// ============================================
// KONSTANTA VALIDASI
// Sesuai struktur database SRS FIX
// ============================================

const MAX_NAME_LENGTH = 100;

const MAX_EMAIL_LENGTH = 120;

const MIN_PASSWORD_LENGTH = 8;

const MAX_PASSWORD_BYTES = 72;

const MAX_TOKEN_LENGTH = 4096;

// Nama dapat menggunakan huruf, spasi,
// titik, apostrof, dan tanda hubung.

const NAME_PATTERN =
    /^[\p{L}\p{M}]+(?:[ .'\u2019-]+[\p{L}\p{M}]+)*\.?$/u;

// ============================================
// NORMALISASI NAMA
// ============================================

function normalizeName(value) {

    return value
        .trim()
        .replace(/\s+/gu, " ");
}

// ============================================
// VALIDASI NAMA LENGKAP
// ============================================

function nameValidation(isOptional = false) {

    const validator = body("name");

    if (isOptional) {

        validator.optional();
    }

    return validator

        .isString()
        .withMessage(
            "Nama lengkap harus berupa teks."
        )
        .bail()

        .customSanitizer(normalizeName)

        .notEmpty()
        .withMessage(
            "Nama lengkap wajib diisi."
        )
        .bail()

        .isLength({
            max: MAX_NAME_LENGTH
        })
        .withMessage(
            "Nama lengkap maksimal 100 karakter."
        )
        .bail()

        .matches(NAME_PATTERN)
        .withMessage(
            "Nama lengkap tidak boleh mengandung angka atau karakter yang tidak valid."
        )
        .bail()

        .custom((value) => {

            if (!/\p{L}/u.test(value)) {

                throw new Error(
                    "Nama lengkap harus mengandung huruf."
                );
            }

            return true;
        });
}

// ============================================
// VALIDASI EMAIL
// ============================================

function emailValidation(isOptional = false) {

    const validator = body("email");

    if (isOptional) {

        validator.optional();
    }

    return validator

        .isString()
        .withMessage(
            "Email harus berupa teks."
        )
        .bail()

        .trim()

        .customSanitizer((value) => {

            return value.toLowerCase();
        })

        .notEmpty()
        .withMessage(
            "Email wajib diisi."
        )
        .bail()

        .isLength({
            max: MAX_EMAIL_LENGTH
        })
        .withMessage(
            "Email maksimal 120 karakter."
        )
        .bail()

        .isEmail()
        .withMessage(
            "Format email tidak valid."
        );
}

// ============================================
// VALIDASI PASSWORD
// ============================================

function passwordValidation() {

    return body("password")

        .isString()
        .withMessage(
            "Kata sandi harus berupa teks."
        )
        .bail()

        .notEmpty()
        .withMessage(
            "Kata sandi wajib diisi."
        )
        .bail()

        .custom((value) => {

            if (value.trim().length === 0) {

                throw new Error(
                    "Kata sandi tidak boleh hanya berisi spasi."
                );
            }

            if (
                Array.from(value).length <
                MIN_PASSWORD_LENGTH
            ) {

                throw new Error(
                    "Kata sandi minimal 8 karakter."
                );
            }

            if (
                Buffer.byteLength(
                    value,
                    "utf8"
                ) > MAX_PASSWORD_BYTES
            ) {

                throw new Error(
                    "Kata sandi melebihi batas maksimal 72 byte."
                );
            }

            if (value.includes("\u0000")) {

                throw new Error(
                    "Kata sandi mengandung karakter yang tidak valid."
                );
            }

            return true;
        });
}

// ============================================
// VALIDASI REFRESH TOKEN
// ============================================

function refreshTokenValidation() {

    return body("refresh_token")

        .isString()
        .withMessage(
            "Refresh token harus berupa teks."
        )
        .bail()

        .notEmpty()
        .withMessage(
            "Refresh token wajib diisi."
        )
        .bail()

        .isLength({
            max: MAX_TOKEN_LENGTH
        })
        .withMessage(
            "Ukuran refresh token tidak valid."
        )
        .bail()

        .matches(
            /^[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/
        )
        .withMessage(
            "Format refresh token tidak valid."
        );
}

// ============================================
// VALIDASI REGISTER
// ============================================

const registerValidation = [

    nameValidation(),

    emailValidation(),

    passwordValidation()

];

// ============================================
// VALIDASI LOGIN
// ============================================

const loginValidation = [

    emailValidation(),

    passwordValidation()

];

// ============================================
// VALIDASI REFRESH TOKEN
// ============================================

const refreshValidation = [

    refreshTokenValidation()

];

// ============================================
// VALIDASI LOGOUT
// ============================================

const logoutValidation = [

    refreshTokenValidation()

];

// ============================================
// VALIDASI EDIT PROFIL
// Mendukung PATCH /api/me
// ============================================

const updateProfileValidation = [

    body().custom((value) => {

        if (
            !value ||
            typeof value !== "object" ||
            Array.isArray(value)
        ) {

            throw new Error(
                "Data perubahan profil tidak valid."
            );
        }

        const allowedFields = [
            "name",
            "email"
        ];

        const submittedFields =
            Object.keys(value);

        if (submittedFields.length === 0) {

            throw new Error(
                "Masukkan nama atau email yang ingin diperbarui."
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
                "Profil hanya mengizinkan perubahan nama dan email."
            );
        }

        return true;
    }),

    nameValidation(true),

    emailValidation(true)

];

// ============================================
// EXPORT VALIDATION
// ============================================

module.exports = {

    registerValidation,

    loginValidation,

    refreshValidation,

    logoutValidation,

    updateProfileValidation

};
