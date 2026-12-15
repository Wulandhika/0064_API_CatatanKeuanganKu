
const { pool } = require("../config/db");

const {
    validateUserId,
    verifyAccessToken,
    compareAccessSession
} = require("../utils/token");

// ============================================
// KONSTANTA AUTENTIKASI
// ============================================

const MAX_TOKEN_LENGTH = 4096;

const BEARER_PATTERN =
    /^Bearer\s+([A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+)$/i;

// ============================================
// RESPONSE UNAUTHORIZED
// ============================================

function unauthorized(res, message, code) {

    res.setHeader(
        "Cache-Control",
        "no-store"
    );

    res.setHeader(
        "WWW-Authenticate",
        "Bearer"
    );

    return res.status(401).json({

        success: false,

        message: message,

        code: code

    });
}

// ============================================
// MIDDLEWARE AUTENTIKASI
// REQ-F05, REQ-F06, REQ-NF07, REQ-NF08
// ============================================

async function authMiddleware(req, res, next) {

    // ========================================
    // MEMERIKSA AUTHORIZATION HEADER
    // ========================================

    const authorization =
        req.headers.authorization;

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

    const match = authorization
        .trim()
        .match(BEARER_PATTERN);

    if (!match) {

        return unauthorized(

            res,

            "Format authorization token tidak valid.",

            "INVALID_AUTH_FORMAT"

        );
    }

    const accessToken = match[1];

    if (accessToken.length > MAX_TOKEN_LENGTH) {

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

        if (
            error.name === "TokenExpiredError"
        ) {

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
    // MEMERIKSA AKUN DAN SESI DATABASE
    // ========================================

    try {

        const result = await pool.query(

            `
            SELECT
                id,
                name,
                email,
                refresh_token_hash,
                refresh_expires_at
            FROM users
            WHERE id = $1
            LIMIT 1
            `,

            [payload.userId]

        );

        // ====================================
        // MEMERIKSA KEBERADAAN AKUN
        // ====================================

        if (result.rowCount === 0) {

            return unauthorized(

                res,

                "Akun pengguna tidak ditemukan.",

                "USER_NOT_FOUND"

            );
        }

        const user = result.rows[0];

        // ====================================
        // MEMERIKSA SESI AKTIF
        // ====================================

        if (
            !user.refresh_token_hash ||
            !user.refresh_expires_at
        ) {

            return unauthorized(

                res,

                "Sesi login sudah tidak aktif. Silakan login kembali.",

                "SESSION_REVOKED"

            );
        }

        // ====================================
        // MEMERIKSA FORMAT HASH
        // ====================================

        if (
            typeof user.refresh_token_hash !== "string" ||
            !/^[0-9a-f]{64}$/.test(
                user.refresh_token_hash
            )
        ) {

            return unauthorized(

                res,

                "Sesi autentikasi tidak valid.",

                "INVALID_SESSION"

            );
        }

        // ====================================
        // MEMERIKSA MASA BERLAKU SESI
        // ====================================

        const sessionExpiresAt = new Date(

            user.refresh_expires_at

        ).getTime();

        if (
            !Number.isFinite(sessionExpiresAt) ||
            sessionExpiresAt <= Date.now()
        ) {

            return unauthorized(

                res,

                "Sesi login telah berakhir. Silakan login kembali.",

                "SESSION_EXPIRED"

            );
        }

        // ====================================
        // MEMERIKSA KESESUAIAN SESI TOKEN
        // ====================================

        const sessionMatches =
            compareAccessSession(

                payload.sessionBinding,

                user.refresh_token_hash

            );

        if (!sessionMatches) {

            return unauthorized(

                res,

                "Access token sudah tidak berlaku.",

                "ACCESS_TOKEN_REPLACED"

            );
        }

        // ====================================
        // MEMASTIKAN ACCESS TOKEN BELUM EXPIRED
        // ====================================

        if (
            payload.expiresAt <=
            Math.floor(Date.now() / 1000)
        ) {

            return unauthorized(

                res,

                "Sesi akses telah berakhir.",

                "ACCESS_TOKEN_EXPIRED"

            );
        }

        // ====================================
        // VALIDASI IDENTITAS BIGINT
        // ====================================

        const userId = validateUserId(
            user.id
        );

        // ====================================
        // MENETAPKAN IDENTITAS AKUN AKTIF
        // ====================================

        req.user = Object.freeze({

            id: userId,

            name: user.name,

            email: user.email

        });

        // ====================================
        // MENETAPKAN INFORMASI SESI
        // ====================================

        req.auth = Object.freeze({

            userId: userId,

            sessionId: payload.sessionId,

            sessionBinding:
                payload.sessionBinding,

            tokenId: payload.tokenId,

            expiresAt: payload.expiresAt

        });

        // Mencegah response data pribadi
        // disimpan oleh HTTP cache.

        res.setHeader(
            "Cache-Control",
            "no-store"
        );

        // ====================================
        // MELANJUTKAN REQUEST
        // ====================================

        return next();

    } catch (error) {

        // Kesalahan database diteruskan
        // ke global error handler.

        return next(error);
    }
}

// ============================================
// EXPORT MIDDLEWARE
// ============================================

module.exports = authMiddleware;
