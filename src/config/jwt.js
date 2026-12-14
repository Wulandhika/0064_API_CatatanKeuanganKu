
require("dotenv").config({ quiet: true });

// ============================================
// KONFIGURASI JWT
// ============================================

const accessSecret = process.env.JWT_ACCESS_SECRET;

const refreshSecret = process.env.JWT_REFRESH_SECRET;

const accessExpiresIn =
    process.env.JWT_ACCESS_EXPIRES_IN || "15m";

const refreshExpiresIn =
    process.env.JWT_REFRESH_EXPIRES_IN || "7d";

// ============================================
// VALIDASI SECRET
// ============================================

function validateSecret(name, value) {

    if (!value || value.length < 64) {

        throw new Error(
            `${name} wajib memiliki minimal 64 karakter.`
        );
    }

    if (
        value.startsWith("your_") ||
        value.startsWith("GANTI_")
    ) {

        throw new Error(
            `${name} belum dikonfigurasi dengan benar.`
        );
    }
}

validateSecret(
    "JWT_ACCESS_SECRET",
    accessSecret
);

validateSecret(
    "JWT_REFRESH_SECRET",
    refreshSecret
);

// ============================================
// SECRET WAJIB BERBEDA
// ============================================

if (accessSecret === refreshSecret) {

    throw new Error(
        "Access secret dan refresh secret harus berbeda."
    );
}

// ============================================
// VALIDASI MASA BERLAKU TOKEN
// ============================================

function validateExpiration(name, value) {

    if (!/^[1-9]\d{0,3}[smhd]$/.test(value)) {

        throw new Error(
            `Konfigurasi ${name} tidak valid.`
        );
    }
}

validateExpiration(
    "JWT_ACCESS_EXPIRES_IN",
    accessExpiresIn
);

validateExpiration(
    "JWT_REFRESH_EXPIRES_IN",
    refreshExpiresIn
);

// ============================================
// KONFIGURASI BCRYPT
// ============================================

const bcryptRounds = Number(
    process.env.BCRYPT_ROUNDS || 12
);

if (
    !Number.isInteger(bcryptRounds) ||
    bcryptRounds < 10 ||
    bcryptRounds > 14
) {

    throw new Error(
        "BCRYPT_ROUNDS harus berada antara 10 dan 14."
    );
}

// ============================================
// EXPORT KONFIGURASI
// ============================================

module.exports = Object.freeze({

    accessSecret,

    refreshSecret,

    accessExpiresIn,

    refreshExpiresIn,

    bcryptRounds,

    algorithm: "HS256",

    issuer: "catatankeuanganku-api",

    audience: "catatankeuanganku-android"

});
