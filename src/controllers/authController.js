
const authService = require("../services/authService");

// ============================================
// DAFTAR ERROR AUTENTIKASI
// ============================================

const AUTH_ERRORS = Object.freeze({

    EMAIL_ALREADY_REGISTERED: {
        status: 409,
        message: "Email sudah terdaftar. Silakan gunakan email lain."
    },

    INVALID_CREDENTIALS: {
        status: 401,
        message: "Email atau kata sandi salah."
    },

    REFRESH_TOKEN_EXPIRED: {
        status: 401,
        message: "Sesi login telah berakhir. Silakan login kembali."
    },

    INVALID_REFRESH_TOKEN: {
        status: 401,
        message: "Refresh token tidak valid atau sudah tidak berlaku."
    },

    USER_NOT_FOUND: {
        status: 401,
        message: "Akun pengguna tidak ditemukan."
    },

    SESSION_REVOKED: {
        status: 401,
        message: "Sesi login sudah tidak aktif. Silakan login kembali."
    }

});

// ============================================
// MENCEGAH PENYIMPANAN RESPONSE AUTENTIKASI
// ============================================

function preventCaching(res) {

    res.setHeader(
        "Cache-Control",
        "no-store"
    );

    res.setHeader(
        "Pragma",
        "no-cache"
    );
}

// ============================================
// PENANGANAN ERROR AUTENTIKASI
// ============================================

function handleAuthError(error, res, next) {

    const knownError = Object.hasOwn(
        AUTH_ERRORS,
        error.code
    )
        ? AUTH_ERRORS[error.code]
        : null;

    if (
        knownError &&
        error.status === knownError.status
    ) {

        return res.status(knownError.status).json({

            success: false,

            message: knownError.message,

            code: error.code

        });
    }

    // Error yang tidak dikenal diteruskan
    // ke global error handler.

    return next(error);
}

// ============================================
// REGISTER PENGGUNA BARU
// REQ-F01
// POST /api/auth/register
// ============================================

async function register(req, res, next) {

    preventCaching(res);

    try {

        const {
            name,
            email,
            password
        } = req.validatedData;

        const user = await authService.register({

            name,

            email,

            password

        });

        return res.status(201).json({

            success: true,

            message: "Pendaftaran berhasil. Silakan login menggunakan akun Anda.",

            data: {

                user: user

            }

        });

    } catch (error) {

        return handleAuthError(
            error,
            res,
            next
        );
    }
}

// ============================================
// LOGIN PENGGUNA
// REQ-F02
// POST /api/auth/login
// ============================================

async function login(req, res, next) {

    preventCaching(res);

    try {

        const {
            email,
            password
        } = req.validatedData;

        const result = await authService.login({

            email,

            password

        });

        return res.status(200).json({

            success: true,

            message: "Login berhasil.",

            data: result

        });

    } catch (error) {

        return handleAuthError(
            error,
            res,
            next
        );
    }
}

// ============================================
// REFRESH TOKEN
// REQ-F03
// POST /api/auth/refresh
// ============================================

async function refresh(req, res, next) {

    preventCaching(res);

    try {

        const {
            refresh_token
        } = req.validatedData;

        const result = await authService.refresh(
            refresh_token
        );

        return res.status(200).json({

            success: true,

            message: "Token berhasil diperbarui.",

            data: result

        });

    } catch (error) {

        return handleAuthError(
            error,
            res,
            next
        );
    }
}

// ============================================
// LOGOUT PENGGUNA
// REQ-F04
// POST /api/auth/logout
// ============================================

async function logout(req, res, next) {

    preventCaching(res);

    try {

        // Memastikan pengguna telah melewati
        // middleware autentikasi.

        if (!req.auth) {

            return res.status(401).json({

                success: false,

                message: "Silakan login terlebih dahulu.",

                code: "AUTH_REQUIRED"

            });
        }

        const {
            refresh_token
        } = req.validatedData;

        // Meneruskan refresh token dan
        // identitas sesi yang terautentikasi.

        await authService.logout(

            refresh_token,

            req.auth

        );

        return res.status(200).json({

            success: true,

            message: "Logout berhasil."

        });

    } catch (error) {

        return handleAuthError(
            error,
            res,
            next
        );
    }
}

// ============================================
// EXPORT CONTROLLER
// ============================================

module.exports = {

    register,

    login,

    refresh,

    logout

};
