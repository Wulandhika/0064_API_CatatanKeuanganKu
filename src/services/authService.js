
const bcrypt = require("bcrypt");

const { pool } = require("../config/db");

const jwtConfig = require("../config/jwt");

const {
    validateUserId,
    generateTokenPair,
    verifyRefreshToken,
    compareRefreshToken,
    compareAccessSession
} = require("../utils/token");

// ============================================
// CUSTOM AUTHENTICATION ERROR
// ============================================

function createError(status, message, code) {

    const error = new Error(message);

    error.status = status;
    error.code = code;

    return error;
}

// ============================================
// FORMAT DATA PENGGUNA
// ============================================

function formatUser(user) {

    return {

        id: validateUserId(user.id),

        name: user.name,

        email: user.email

    };
}

// ============================================
// FORMAT RESPONSE AUTENTIKASI
// ============================================

function formatAuthResponse(user, tokenPair) {

    return {

        user: formatUser(user),

        access_token: tokenPair.accessToken,

        refresh_token: tokenPair.refreshToken,

        token_type: "Bearer"

    };
}

// ============================================
// DATABASE TRANSACTION
// ============================================

async function runTransaction(callback) {

    const client = await pool.connect();

    let transactionStarted = false;

    let releaseError = null;

    try {

        await client.query("BEGIN");

        transactionStarted = true;

        const result = await callback(client);

        await client.query("COMMIT");

        transactionStarted = false;

        return result;

    } catch (error) {

        if (transactionStarted) {

            try {

                await client.query("ROLLBACK");

            } catch (rollbackError) {

                releaseError = rollbackError;
            }

        } else {

            releaseError = error;
        }

        throw error;

    } finally {

        client.release(releaseError || undefined);
    }
}

// ============================================
// ERROR LOGIN
// ============================================

function invalidCredentials() {

    return createError(

        401,

        "Email atau kata sandi salah.",

        "INVALID_CREDENTIALS"

    );
}

// ============================================
// MENYIMPAN REFRESH TOKEN AKTIF
// ============================================

async function saveRefreshToken(
    client,
    userId,
    tokenPair
) {

    await client.query(

        `
        UPDATE users
        SET
            refresh_token_hash = $1,
            refresh_expires_at = $2
        WHERE id = $3
        `,

        [
            tokenPair.refreshTokenHash,
            tokenPair.refreshExpiresAt,
            userId
        ]
    );
}

// ============================================
// MENCABUT REFRESH TOKEN
// ============================================

async function revokeRefreshToken(
    client,
    userId
) {

    await client.query(

        `
        UPDATE users
        SET
            refresh_token_hash = NULL,
            refresh_expires_at = NULL
        WHERE id = $1
        `,

        [userId]
    );
}

// ============================================
// MEMERIKSA MASA BERLAKU SESI
// ============================================

function validateActiveSession(user) {

    if (
        !user.refresh_token_hash ||
        !user.refresh_expires_at
    ) {

        throw createError(

            401,

            "Sesi login sudah tidak aktif. Silakan login kembali.",

            "SESSION_REVOKED"

        );
    }

    const expiresAt = new Date(
        user.refresh_expires_at
    ).getTime();

    if (
        !Number.isFinite(expiresAt) ||
        expiresAt <= Date.now()
    ) {

        throw createError(

            401,

            "Sesi login telah berakhir. Silakan login kembali.",

            "REFRESH_TOKEN_EXPIRED"

        );
    }
}

// ============================================
// REGISTER PENGGUNA BARU
// REQ-F01
// ============================================

async function register({
    name,
    email,
    password
}) {

    const normalizedName =
        name.trim().replace(/\s+/gu, " ");

    const normalizedEmail =
        email.trim().toLowerCase();

    // Memeriksa keunikan email.

    const existingUser = await pool.query(

        `
        SELECT id
        FROM users
        WHERE email = $1
        LIMIT 1
        `,

        [normalizedEmail]
    );

    if (existingUser.rowCount > 0) {

        throw createError(

            409,

            "Email sudah terdaftar. Silakan gunakan email lain.",

            "EMAIL_ALREADY_REGISTERED"

        );
    }

    // Hash password menggunakan Bcrypt.

    const passwordHash = await bcrypt.hash(

        password,

        jwtConfig.bcryptRounds

    );

    try {

        const result = await pool.query(

            `
            INSERT INTO users (
                name,
                email,
                password_hash
            )
            VALUES ($1, $2, $3)
            RETURNING
                id,
                name,
                email
            `,

            [
                normalizedName,
                normalizedEmail,
                passwordHash
            ]
        );

        // Akun baru tidak memiliki kategori,
        // transaksi, tabungan, anggaran,
        // maupun tagihan bawaan.

        return formatUser(
            result.rows[0]
        );

    } catch (error) {

        // Menangani registrasi email duplikat
        // yang terjadi secara bersamaan.

        if (
            error.code === "23505" &&
            error.constraint === "users_email_key"
        ) {

            throw createError(

                409,

                "Email sudah terdaftar.",

                "EMAIL_ALREADY_REGISTERED"

            );
        }

        throw error;
    }
}

// ============================================
// LOGIN PENGGUNA
// REQ-F02
// ============================================

async function login({
    email,
    password
}) {

    const normalizedEmail =
        email.trim().toLowerCase();

    const result = await pool.query(

        `
        SELECT
            id,
            name,
            email,
            password_hash
        FROM users
        WHERE email = $1
        LIMIT 1
        `,

        [normalizedEmail]
    );

    if (result.rowCount === 0) {

        throw invalidCredentials();
    }

    const user = result.rows[0];

    // Memeriksa kecocokan password.

    const passwordMatches = await bcrypt.compare(

        password,

        user.password_hash

    );

    if (!passwordMatches) {

        throw invalidCredentials();
    }

    return runTransaction(async (client) => {

        // Mengunci baris akun agar proses login,
        // refresh, dan logout tidak bertabrakan.

        const lockedResult = await client.query(

            `
            SELECT
                id,
                name,
                email,
                password_hash
            FROM users
            WHERE id = $1
            FOR UPDATE
            `,

            [user.id]
        );

        if (lockedResult.rowCount === 0) {

            throw invalidCredentials();
        }

        const lockedUser =
            lockedResult.rows[0];

        // Memastikan kredensial belum berubah
        // sejak pemeriksaan password.

        if (
            lockedUser.email !== normalizedEmail ||
            lockedUser.password_hash !== user.password_hash
        ) {

            throw invalidCredentials();
        }

        // Membuat pasangan JWT baru.

        const tokenPair = generateTokenPair(

            lockedUser.id

        );

        // Mengganti refresh token lama.
        // Satu akun memiliki satu sesi aktif.

        await saveRefreshToken(

            client,

            lockedUser.id,

            tokenPair

        );

        return formatAuthResponse(

            lockedUser,

            tokenPair

        );
    });
}

// ============================================
// MEMVALIDASI REFRESH TOKEN
// ============================================

function getRefreshPayload(refreshToken) {

    try {

        return verifyRefreshToken(
            refreshToken
        );

    } catch (error) {

        if (
            error.name === "TokenExpiredError"
        ) {

            throw createError(

                401,

                "Sesi login telah berakhir. Silakan login kembali.",

                "REFRESH_TOKEN_EXPIRED"

            );
        }

        throw createError(

            401,

            "Refresh token tidak valid.",

            "INVALID_REFRESH_TOKEN"

        );
    }
}

// ============================================
// REFRESH TOKEN ROTATION
// REQ-F03
// ============================================

async function refresh(refreshToken) {

    const payload = getRefreshPayload(
        refreshToken
    );

    return runTransaction(async (client) => {

        const result = await client.query(

            `
            SELECT
                id,
                name,
                email,
                refresh_token_hash,
                refresh_expires_at
            FROM users
            WHERE id = $1
            FOR UPDATE
            `,

            [payload.userId]
        );

        if (result.rowCount === 0) {

            throw createError(

                401,

                "Akun pengguna tidak ditemukan.",

                "USER_NOT_FOUND"

            );
        }

        const user = result.rows[0];

        // Memeriksa sesi yang tersimpan.

        validateActiveSession(user);

        // Refresh token harus sama dengan
        // token aktif yang ada di database.

        const tokenMatches = compareRefreshToken(

            refreshToken,

            user.refresh_token_hash

        );

        if (!tokenMatches) {

            throw createError(

                401,

                "Refresh token sudah tidak berlaku.",

                "INVALID_REFRESH_TOKEN"

            );
        }

        // Membuat access dan refresh token baru.

        const tokenPair = generateTokenPair(

            user.id,

            payload.sessionId

        );

        // Menimpa hash refresh token sebelumnya.

        await saveRefreshToken(

            client,

            user.id,

            tokenPair

        );

        return formatAuthResponse(

            user,

            tokenPair

        );
    });
}

// ============================================
// LOGOUT PENGGUNA
// REQ-F04
// ============================================

async function logout(
    refreshToken,
    authenticatedSession
) {

    // Logout harus berasal dari sesi
    // yang sudah diautentikasi.

    if (!authenticatedSession) {

        throw createError(

            401,

            "Sesi login tidak valid.",

            "SESSION_REVOKED"

        );
    }

    const payload = getRefreshPayload(
        refreshToken
    );

    // Access dan refresh token harus
    // berasal dari akun yang sama.

    if (
        payload.userId !==
        validateUserId(authenticatedSession.userId)
    ) {

        throw createError(

            401,

            "Refresh token tidak sesuai dengan akun aktif.",

            "INVALID_REFRESH_TOKEN"

        );
    }

    return runTransaction(async (client) => {

        const result = await client.query(

            `
            SELECT
                id,
                refresh_token_hash,
                refresh_expires_at
            FROM users
            WHERE id = $1
            FOR UPDATE
            `,

            [payload.userId]
        );

        if (result.rowCount === 0) {

            throw createError(

                401,

                "Akun pengguna tidak ditemukan.",

                "USER_NOT_FOUND"

            );
        }

        const user = result.rows[0];

        validateActiveSession(user);

        // Memastikan refresh token masih aktif.

        const tokenMatches = compareRefreshToken(

            refreshToken,

            user.refresh_token_hash

        );

        // Memastikan access token masih berasal
        // dari sesi yang sama dengan database.

        const sessionMatches = compareAccessSession(

            authenticatedSession.sessionBinding,

            user.refresh_token_hash

        );

        if (!tokenMatches || !sessionMatches) {

            throw createError(

                401,

                "Token tidak sesuai dengan sesi aktif.",

                "INVALID_REFRESH_TOKEN"

            );
        }

        // Menghapus hash refresh token aktif.

        await revokeRefreshToken(

            client,

            user.id

        );

        // Logout tidak menghapus akun maupun
        // data keuangan milik pengguna.

        return true;
    });
}

// ============================================
// EXPORT AUTHENTICATION SERVICE
// ============================================

module.exports = {

    register,

    login,

    refresh,

    logout

};
