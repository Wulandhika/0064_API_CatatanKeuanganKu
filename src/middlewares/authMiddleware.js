
const { pool } = require("../config/db");

const {
    verifyAccessToken
} = require("../utils/token");

// ============================================
// RESPONSE UNAUTHORIZED
// ============================================

function unauthorized(res, message, code) {

    return res.status(401).json({

        success: false,

        message: message,

        code: code

    });
}

// ============================================
// MIDDLEWARE AUTENTIKASI
// ============================================

async function authMiddleware(req, res, next) {

    // ========================================
    // MEMERIKSA AUTHORIZATION HEADER
    // ========================================

    const authorization = req.headers.authorization;

    if (
        typeof authorization !== "string" ||
        authorization.trim() === ""
    ) {

        return unauthorized(

            res,

            "Silakan login terlebih dahulu.",

            "AUTH_REQUIRED"

        );
    }

    // ========================================
    // MENGAMBIL BEARER TOKEN
    // ========================================

    const bearerPattern =
        /^Bearer\s+([A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+)$/i;

    const match = authorization
        .trim()
        .match(bearerPattern);

    if (!match) {

        return unauthorized(

            res,

            "Format authorization token tidak valid.",

            "INVALID_AUTH_FORMAT"

        );
    }

    const accessToken = match[1];

    if (accessToken.length > 4096) {

        return unauthorized(

            res,

            "Ukuran token tidak valid.",

            "INVALID_TOKEN"

        );
    }

    // ========================================
    // VERIFIKASI ACCESS TOKEN
    // ========================================

    let payload;

    try {

        payload = verifyAccessToken(
            accessToken
        );

    } catch (error) {

        if (error.name === "TokenExpiredError") {

            return unauthorized(

                res,

                "Sesi akses telah berakhir.",

                "ACCESS_TOKEN_EXPIRED"

            );
        }

        return unauthorized(

            res,

            "Token autentikasi tidak valid.",

            "INVALID_TOKEN"

        );
    }

    // ========================================
    // MEMERIKSA PENGGUNA DAN SESI DATABASE
    // ========================================

    try {

        const result = await pool.query(

            `
            SELECT
                id,
                name,
                email,
                refresh_sessions -> ($2::text)
                    AS active_session
            FROM users
            WHERE id = $1
            LIMIT 1
            `,

            [
                payload.userId,
                payload.sessionId
            ]

        );

        // ====================================
        // PENGGUNA TIDAK DITEMUKAN
        // ====================================

        if (result.rowCount === 0) {

            return unauthorized(

                res,

                "Akun pengguna tidak ditemukan.",

                "USER_NOT_FOUND"

            );
        }

        const user = result.rows[0];

        const activeSession = user.active_session;

        // ====================================
        // MEMERIKSA SESI LOGIN
        // ====================================

        if (
            !activeSession ||
            typeof activeSession !== "object" ||
            Array.isArray(activeSession)
        ) {

            return unauthorized(

                res,

                "Sesi login sudah tidak aktif. Silakan login kembali.",

                "SESSION_REVOKED"

            );
        }

        // ====================================
        // MEMERIKSA MASA BERLAKU SESI
        // ====================================

        const sessionExpiresAt =
            activeSession.expires_at;

        const currentTime = Math.floor(
            Date.now() / 1000
        );

        if (
            !Number.isSafeInteger(
                sessionExpiresAt
            ) ||
            sessionExpiresAt <= currentTime
        ) {

            return unauthorized(

                res,

                "Sesi login telah berakhir. Silakan login kembali.",

                "SESSION_EXPIRED"

            );
        }

        // ====================================
        // MEMERIKSA HASH REFRESH TOKEN
        // ====================================

        if (
            typeof activeSession.token_hash !== "string" ||
            !/^[0-9a-f]{64}$/i.test(
                activeSession.token_hash
            )
        ) {

            return unauthorized(

                res,

                "Sesi autentikasi tidak valid.",

                "INVALID_SESSION"

            );
        }

        // ====================================
        // MENETAPKAN IDENTITAS AKUN AKTIF
        // ====================================

        req.user = Object.freeze({

            id: user.id,

            name: user.name,

            email: user.email

        });

        req.auth = Object.freeze({

            userId: user.id,

            sessionId: payload.sessionId,

            tokenId: payload.tokenId,

            expiresAt: payload.expiresAt

        });

        // ====================================
        // MELANJUTKAN REQUEST
        // ====================================

        return next();

    } catch (error) {

        return next(error);
    }
}

// ============================================
// EXPORT MIDDLEWARE
// ============================================

module.exports = authMiddleware;
