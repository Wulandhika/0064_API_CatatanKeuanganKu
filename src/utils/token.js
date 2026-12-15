
const jwt = require("jsonwebtoken");

const crypto = require("crypto");

const jwtConfig = require("../config/jwt");

// ============================================
// KONSTANTA
// ============================================

// Batas maksimum BIGINT PostgreSQL.

const MAX_USER_ID = 9223372036854775807n;

const MAX_TOKEN_LENGTH = 4096;

const UUID_PATTERN =
    /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

const TOKEN_PATTERN =
    /^[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/;

// ============================================
// VALIDASI USER ID BIGINT
// ============================================

function validateUserId(userId) {

    let id;

    if (typeof userId === "bigint") {

        id = userId.toString();

    } else if (typeof userId === "number") {

        if (!Number.isSafeInteger(userId)) {

            throw new Error(
                "Identitas pengguna tidak valid."
            );
        }

        id = String(userId);

    } else if (typeof userId === "string") {

        id = userId;

    } else {

        throw new Error(
            "Identitas pengguna tidak valid."
        );
    }

    if (!/^[1-9]\d{0,18}$/.test(id)) {

        throw new Error(
            "Identitas pengguna tidak valid."
        );
    }

    if (BigInt(id) > MAX_USER_ID) {

        throw new Error(
            "Identitas pengguna melebihi batas BIGINT."
        );
    }

    // ID dikembalikan sebagai string agar
    // tidak kehilangan presisi JavaScript.

    return id;
}

// ============================================
// MEMBUAT IDENTITAS SESI
// ============================================

function createSessionId() {

    return crypto.randomUUID();
}

// ============================================
// VALIDASI UUID
// ============================================

function validateSessionId(sessionId) {

    if (
        typeof sessionId !== "string" ||
        !UUID_PATTERN.test(sessionId)
    ) {

        throw new Error(
            "Identitas sesi tidak valid."
        );
    }

    return sessionId;
}

// ============================================
// VALIDASI FORMAT TOKEN
// ============================================

function validateTokenFormat(token) {

    if (
        typeof token !== "string" ||
        token.length === 0 ||
        token.length > MAX_TOKEN_LENGTH ||
        !TOKEN_PATTERN.test(token)
    ) {

        throw new Error(
            "Format token tidak valid."
        );
    }

    return token;
}

// ============================================
// MEMBUAT ACCESS TOKEN
// ============================================

function generateAccessToken(
    userId,
    sessionId,
    refreshTokenHash
) {

    const id = validateUserId(userId);

    const sid = validateSessionId(sessionId);

    if (
        typeof refreshTokenHash !== "string" ||
        !/^[0-9a-f]{64}$/.test(refreshTokenHash)
    ) {

        throw new Error(
            "Identitas token sesi tidak valid."
        );
    }

    return jwt.sign(

        {
            type: "access",
            sid: sid,
            session_binding: hashValue(refreshTokenHash)
        },

        jwtConfig.accessSecret,

        {
            algorithm: jwtConfig.algorithm,

            subject: id,

            issuer: jwtConfig.issuer,

            audience: jwtConfig.audience,

            expiresIn: jwtConfig.accessExpiresIn,

            jwtid: crypto.randomUUID()
        }
    );
}

// ============================================
// MEMBUAT REFRESH TOKEN
// ============================================

function generateRefreshToken(
    userId,
    sessionId
) {

    const id = validateUserId(userId);

    const sid = validateSessionId(sessionId);

    return jwt.sign(

        {
            type: "refresh",
            sid: sid
        },

        jwtConfig.refreshSecret,

        {
            algorithm: jwtConfig.algorithm,

            subject: id,

            issuer: jwtConfig.issuer,

            audience: jwtConfig.audience,

            expiresIn: jwtConfig.refreshExpiresIn,

            jwtid: crypto.randomUUID()
        }
    );
}

// ============================================
// HASH SHA-256
// ============================================

function hashValue(value) {

    return crypto
        .createHash("sha256")
        .update(value, "utf8")
        .digest("hex");
}

// ============================================
// HASH REFRESH TOKEN
// ============================================

function hashRefreshToken(token) {

    validateTokenFormat(token);

    return hashValue(token);
}

// ============================================
// MEMBUAT PASANGAN TOKEN
// ============================================

function generateTokenPair(
    userId,
    sessionId = createSessionId()
) {

    const id = validateUserId(userId);

    const sid = validateSessionId(sessionId);

    // Refresh token dibuat terlebih dahulu.

    const refreshToken = generateRefreshToken(

        id,

        sid

    );

    const refreshTokenHash =
        hashRefreshToken(refreshToken);

    const refreshPayload =
        verifyRefreshToken(refreshToken);

    // Access token dihubungkan dengan
    // refresh token yang sedang aktif.

    const accessToken = generateAccessToken(

        id,

        sid,

        refreshTokenHash

    );

    return {

        sessionId: sid,

        accessToken,

        refreshToken,

        refreshTokenHash,

        refreshExpiresAt: new Date(
            refreshPayload.expiresAt * 1000
        )

    };
}

// ============================================
// VALIDASI PAYLOAD TOKEN
// ============================================

function validatePayload(
    payload,
    expectedType
) {

    if (
        !payload ||
        typeof payload !== "object" ||
        Array.isArray(payload)
    ) {

        throw new Error(
            "Payload token tidak valid."
        );
    }

    if (payload.type !== expectedType) {

        throw new Error(
            "Jenis token tidak sesuai."
        );
    }

    if (typeof payload.sub !== "string") {

        throw new Error(
            "Identitas token tidak valid."
        );
    }

    if (
        !Number.isSafeInteger(payload.exp) ||
        !Number.isSafeInteger(payload.iat) ||
        payload.exp <= payload.iat
    ) {

        throw new Error(
            "Masa berlaku token tidak valid."
        );
    }

    const result = {

        userId: validateUserId(payload.sub),

        sessionId: validateSessionId(payload.sid),

        tokenId: validateSessionId(payload.jti),

        type: payload.type,

        issuedAt: payload.iat,

        expiresAt: payload.exp

    };

    if (expectedType === "access") {

        if (
            typeof payload.session_binding !== "string" ||
            !/^[0-9a-f]{64}$/.test(
                payload.session_binding
            )
        ) {

            throw new Error(
                "Identitas sesi access token tidak valid."
            );
        }

        result.sessionBinding =
            payload.session_binding;
    }

    return result;
}

// ============================================
// VERIFIKASI ACCESS TOKEN
// ============================================

function verifyAccessToken(token) {

    validateTokenFormat(token);

    const payload = jwt.verify(

        token,

        jwtConfig.accessSecret,

        {
            algorithms: [jwtConfig.algorithm],

            issuer: jwtConfig.issuer,

            audience: jwtConfig.audience
        }
    );

    return validatePayload(

        payload,

        "access"

    );
}

// ============================================
// VERIFIKASI REFRESH TOKEN
// ============================================

function verifyRefreshToken(token) {

    validateTokenFormat(token);

    const payload = jwt.verify(

        token,

        jwtConfig.refreshSecret,

        {
            algorithms: [jwtConfig.algorithm],

            issuer: jwtConfig.issuer,

            audience: jwtConfig.audience
        }
    );

    return validatePayload(

        payload,

        "refresh"

    );
}

// ============================================
// MEMBANDINGKAN HASH SECARA AMAN
// ============================================

function compareHashes(firstHash, secondHash) {

    if (
        typeof firstHash !== "string" ||
        typeof secondHash !== "string" ||
        !/^[0-9a-f]{64}$/i.test(firstHash) ||
        !/^[0-9a-f]{64}$/i.test(secondHash)
    ) {

        return false;
    }

    const firstBuffer = Buffer.from(

        firstHash,

        "hex"

    );

    const secondBuffer = Buffer.from(

        secondHash,

        "hex"

    );

    return crypto.timingSafeEqual(

        firstBuffer,

        secondBuffer

    );
}

// ============================================
// MEMBANDINGKAN REFRESH TOKEN
// ============================================

function compareRefreshToken(
    token,
    storedHash
) {

    try {

        const incomingHash =
            hashRefreshToken(token);

        return compareHashes(

            incomingHash,

            storedHash

        );

    } catch {

        return false;
    }
}

// ============================================
// MEMERIKSA SESI ACCESS TOKEN
// ============================================

function compareAccessSession(
    sessionBinding,
    storedRefreshHash
) {

    if (
        typeof storedRefreshHash !== "string" ||
        !/^[0-9a-f]{64}$/.test(storedRefreshHash)
    ) {

        return false;
    }

    const expectedBinding =
        hashValue(storedRefreshHash);

    return compareHashes(

        sessionBinding,

        expectedBinding

    );
}

// ============================================
// EXPORT FUNCTIONS
// ============================================

module.exports = {

    validateUserId,

    createSessionId,

    generateAccessToken,

    generateRefreshToken,

    generateTokenPair,

    verifyAccessToken,

    verifyRefreshToken,

    hashRefreshToken,

    compareRefreshToken,

    compareAccessSession

};
