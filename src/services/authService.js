
const bcrypt = require("bcrypt");

const { pool } = require("../config/db");

const jwtConfig = require("../config/jwt");

const {
    generateTokenPair,
    verifyRefreshToken,
    hashRefreshToken,
    compareRefreshToken
} = require("../utils/token");

// ============================================
// KONFIGURASI SESI
// ============================================

const MAX_ACTIVE_SESSIONS = 20;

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

        id: user.id,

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

                client.release(rollbackError);

                clientReleased = true;
            }
        }

        throw error;

    } finally {

        if (!clientReleased) {

            client.release();
        }
    }
}

// ============================================
// MEMBERSIHKAN SESI KEDALUWARSA
// ============================================

function cleanExpiredSessions(sessions) {

    const currentTime = Math.floor(
        Date.now() / 1000
    );

    const activeSessions = {};

    if (
        !sessions ||
        typeof sessions !== "object" ||
        Array.isArray(sessions)
    ) {

        return activeSessions;
    }

    for (const [sessionId, session] of Object.entries(sessions)) {

        if (
            session &&
            Number.isSafeInteger(session.expires_at) &&
            session.expires_at > currentTime &&
            typeof session.token_hash === "string" &&
            /^[0-9a-f]{64}$/i.test(session.token_hash)
        ) {

            activeSessions[sessionId] = session;
        }
    }

    return activeSessions;
}

// ============================================
// MEMBATASI JUMLAH SESI AKTIF
// ============================================

function limitActiveSessions(sessions) {

    const sessionIds = Object.keys(sessions);

    sessionIds.sort((first, second) => {

        return (
            (sessions[first].last_used_at || 0) -
            (sessions[second].last_used_at || 0)
        );
    });

    while (
        sessionIds.length >= MAX_ACTIVE_SESSIONS
    ) {

        const oldestSessionId =
            sessionIds.shift();

        delete sessions[oldestSessionId];
    }

    return sessions;
}

// ============================================
// MEMBUAT DATA SESI
// ============================================

function createSessionData(refreshToken) {

    const payload = verifyRefreshToken(
        refreshToken
    );

    const currentTime = Math.floor(
        Date.now() / 1000
    );

    return {

        token_hash: hashRefreshToken(
            refreshToken
        ),

        expires_at: payload.expiresAt,

        last_used_at: currentTime

    };
}

// ============================================
// MENYIMPAN SESI KE DATABASE
// ============================================

async function saveSessions(
    client,
    userId,
    sessions
) {

    await client.query(

        `
        UPDATE users
        SET refresh_sessions = $1::jsonb
        WHERE id = $2
        `,

        [
            JSON.stringify(sessions),
            userId
        ]
    );
}

// ============================================
// REGISTER PENGGUNA BARU
// ============================================

async function register({
    name,
    email,
    password
}) {

    const normalizedEmail =
        email.trim().toLowerCase();

    const normalizedName =
        name.trim().replace(/\s+/gu, " ");

    // Memeriksa email yang sudah terdaftar.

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

            "Email sudah terdaftar. Silakan gunakan email lain atau masuk ke akun Anda.",

            "EMAIL_ALREADY_REGISTERED"

        );
    }

    // Password tidak disimpan dalam bentuk asli.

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

        // Tidak membuat kategori, transaksi,
        // anggaran, target tabungan, atau tagihan.

        return formatUser(result.rows[0]);

    } catch (error) {

        // Menangani dua registrasi email yang sama
        // pada waktu hampir bersamaan.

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

        throw createError(

            401,

            "Email atau kata sandi salah.",

            "INVALID_CREDENTIALS"

        );
    }

    const user = result.rows[0];

    // Memeriksa password menggunakan Bcrypt.

    const passwordMatches = await bcrypt.compare(

        password,

        user.password_hash

    );

    if (!passwordMatches) {

        throw createError(

            401,

            "Email atau kata sandi salah.",

            "INVALID_CREDENTIALS"

        );
    }

    return runTransaction(async (client) => {

        // Mengunci baris pengguna agar pembaruan
        // sesi tidak bertabrakan.

        const lockedResult = await client.query(

            `
            SELECT
                id,
                name,
                email,
                password_hash,
                refresh_sessions
            FROM users
            WHERE id = $1
            FOR UPDATE
            `,

            [user.id]
        );

        if (lockedResult.rowCount === 0) {

            throw createError(

                401,

                "Email atau kata sandi salah.",

                "INVALID_CREDENTIALS"

            );
        }

        const lockedUser = lockedResult.rows[0];

        if (
            lockedUser.password_hash !== user.password_hash ||
            lockedUser.email !== normalizedEmail
        ) {

            throw createError(

                401,

                "Email atau kata sandi salah.",

                "INVALID_CREDENTIALS"

            );
        }

        // Membersihkan sesi yang sudah kedaluwarsa.

        let sessions = cleanExpiredSessions(

            lockedUser.refresh_sessions

        );

        sessions = limitActiveSessions(sessions);

        // Membuat token untuk sesi login baru.

        const tokenPair = generateTokenPair(

            lockedUser.id

        );

        sessions[tokenPair.sessionId] =
            createSessionData(
                tokenPair.refreshToken
            );

        await saveSessions(

            client,

            lockedUser.id,

            sessions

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

        if (error.name === "TokenExpiredError") {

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
// REFRESH ACCESS TOKEN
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
                refresh_sessions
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

        const sessions = cleanExpiredSessions(

            user.refresh_sessions

        );

        const activeSession =
            sessions[payload.sessionId];

        if (!activeSession) {

            throw createError(

                401,

                "Sesi login sudah tidak aktif.",

                "SESSION_REVOKED"

            );
        }

        // Refresh token harus sama dengan token
        // terbaru yang tercatat pada database.

        const tokenMatches = compareRefreshToken(

            refreshToken,

            activeSession.token_hash

        );

        if (!tokenMatches) {

            throw createError(

                401,

                "Refresh token sudah tidak berlaku.",

                "INVALID_REFRESH_TOKEN"

            );
        }

        // Refresh token rotation:
        // Access dan refresh token diganti.

        const tokenPair = generateTokenPair(

            user.id,

            payload.sessionId

        );

        sessions[payload.sessionId] =
            createSessionData(
                tokenPair.refreshToken
            );

        await saveSessions(

            client,

            user.id,

            sessions

        );

        return formatAuthResponse(

            user,

            tokenPair

        );
    });
}

// ============================================
// LOGOUT PENGGUNA
// ============================================

async function logout(refreshToken) {

    const payload = getRefreshPayload(
        refreshToken
    );

    return runTransaction(async (client) => {

        const result = await client.query(

            `
            SELECT
                id,
                refresh_sessions
            FROM users
            WHERE id = $1
            FOR UPDATE
            `,

            [payload.userId]
        );

        if (result.rowCount === 0) {

            return true;
        }

        const user = result.rows[0];

        const sessions = cleanExpiredSessions(

            user.refresh_sessions

        );

        const activeSession =
            sessions[payload.sessionId];

        // Logout yang sudah dilakukan
        // tidak perlu diulang.

        if (!activeSession) {

            return true;
        }

        const tokenMatches = compareRefreshToken(

            refreshToken,

            activeSession.token_hash

        );

        if (!tokenMatches) {

            throw createError(

                401,

                "Refresh token tidak valid.",

                "INVALID_REFRESH_TOKEN"

            );
        }

        // Hanya mencabut sesi perangkat ini.
        // Sesi perangkat lain tetap aktif.

        delete sessions[payload.sessionId];

        await saveSessions(

            client,

            user.id,

            sessions

        );

        // Tidak menghapus akun atau data keuangan.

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
