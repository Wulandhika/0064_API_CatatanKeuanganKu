const jwt = require("jsonwebtoken");

const crypto = require("crypto");

const jwtConfig = require("../config/jwt");

// ============================================
// VALIDASI USER ID
// ============================================

function validateUserId(userId) {

    const id = Number(userId);

    if (
        !Number.isSafeInteger(id) ||
        id < 1 ||
        id > 2147483647
    ) {

        throw new Error(
            "Identitas pengguna tidak valid."
        );
    }

    return id;
}

// ============================================
// MEMBUAT SESSION ID
// ============================================

function createSessionId() {

    return crypto.randomUUID();
}

// ============================================
// VALIDASI SESSION ID
// ============================================

function validateSessionId(sessionId) {

    const uuidPattern =
        /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

    if (
        typeof sessionId !== "string" ||
        !uuidPattern.test(sessionId)
    ) {

        throw new Error(
            "Session ID tidak valid."
        );
    }

    return sessionId;
}

// ============================================
// MEMBUAT ACCESS TOKEN
// ============================================

function generateAccessToken(userId, sessionId) {

    const id = validateUserId(userId);

    const sid = validateSessionId(sessionId);

    return jwt.sign(

        {
            type: "access",
            sid: sid
        },

        jwtConfig.accessSecret,

        {
            algorithm: jwtConfig.algorithm,

            subject: String(id),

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

function generateRefreshToken(userId, sessionId) {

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

            subject: String(id),

            issuer: jwtConfig.issuer,

            audience: jwtConfig.audience,

            expiresIn: jwtConfig.refreshExpiresIn,

            jwtid: crypto.randomUUID()
        }
    );
}

// ============================================
// MEMBUAT PASANGAN TOKEN
// ============================================

function generateTokenPair(
    userId,
    sessionId = createSessionId()
) {

    return {

        sessionId,

        accessToken: generateAccessToken(
            userId,
            sessionId
        ),

        refreshToken: generateRefreshToken(
            userId,
            sessionId
        )
    };
}

// ============================================
// VALIDASI PAYLOAD TOKEN
// ============================================

function validatePayload(payload, expectedType) {

    if (
        !payload ||
        typeof payload !== "object"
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

    if (
        typeof payload.sub !== "string" ||
        !/^[1-9]\d*$/.test(payload.sub)
    ) {

        throw new Error(
            "Identitas token tidak valid."
        );
    }

    if (
        !Number.isInteger(payload.exp) ||
        !Number.isInteger(payload.iat)
    ) {

        throw new Error(
            "Masa berlaku token tidak valid."
        );
    }

    return {

        userId: validateUserId(payload.sub),

        sessionId: validateSessionId(payload.sid),

        tokenId: validateSessionId(payload.jti),

        type: payload.type,

        issuedAt: payload.iat,

        expiresAt: payload.exp
    };
}

// ============================================
// VERIFIKASI ACCESS TOKEN
// ============================================

function verifyAccessToken(token) {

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
// HASH REFRESH TOKEN
// ============================================

function hashRefreshToken(token) {

    if (
        typeof token !== "string" ||
        token.length === 0
    ) {

        throw new Error(
            "Refresh token tidak valid."
        );
    }

    return crypto
        .createHash("sha256")
        .update(token)
        .digest("hex");
}

// ============================================
// MEMBANDINGKAN HASH TOKEN
// ============================================

function compareRefreshToken(token, storedHash) {

    if (
        typeof token !== "string" ||
        token.length === 0 ||
        typeof storedHash !== "string" ||
        !/^[0-9a-f]{64}$/i.test(storedHash)
    ) {

        return false;
    }

    const incomingHash = Buffer.from(
        hashRefreshToken(token),
        "hex"
    );

    const databaseHash = Buffer.from(
        storedHash,
        "hex"
    );

    return crypto.timingSafeEqual(
        incomingHash,
        databaseHash
    );
}

// ============================================
// EXPORT FUNCTIONS
// ============================================

module.exports = {

    createSessionId,

    generateAccessToken,

    generateRefreshToken,

    generateTokenPair,

    verifyAccessToken,

    verifyRefreshToken,

    hashRefreshToken,

    compareRefreshToken

};
