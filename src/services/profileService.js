
const { pool } = require("../config/db");

const {
    validateUserId
} = require("../utils/token");

// ============================================
// CUSTOM PROFILE ERROR
// ============================================

function createError(status, message, code) {

    const error = new Error(message);

    error.status = status;
    error.code = code;

    return error;
}

function userNotFound() {

    return createError(

        404,

        "Pengguna tidak ditemukan.",

        "USER_NOT_FOUND"

    );
}

function emailAlreadyExists() {

    return createError(

        409,

        "Email sudah digunakan oleh akun lain.",

        "EMAIL_ALREADY_EXISTS"

    );
}

// ============================================
// FORMAT DATA PROFIL
// ============================================

function formatProfile(user) {

    return {

        id: validateUserId(
            user.id
        ),

        name:
            user.name,

        email:
            user.email

    };
}

// ============================================
// LIHAT PROFIL PENGGUNA
// GET /api/me
// REQ-F38
// ============================================

async function getProfile(userId) {

    const ownerId =
        validateUserId(userId);

    const result = await pool.query(

        `
        SELECT

            id,
            name,
            email

        FROM users

        WHERE id = $1

        LIMIT 1
        `,

        [
            ownerId
        ]

    );

    if (result.rowCount === 0) {

        throw userNotFound();
    }

    return formatProfile(
        result.rows[0]
    );
}

// ============================================
// UBAH PROFIL PENGGUNA
// PATCH /api/me
// REQ-F38
// ============================================

async function updateProfile(
    userId,
    data
) {

    const ownerId =
        validateUserId(userId);

    const updates = [];

    const values = [];

    // ========================================
    // UPDATE NAMA
    // ========================================

    if (data.name !== undefined) {

        values.push(
            data.name
        );

        updates.push(

            `name = $${values.length}`

        );
    }

    // ========================================
    // UPDATE EMAIL
    // ========================================

    if (data.email !== undefined) {

        const email = data.email

            .trim()

            .toLowerCase();

        values.push(email);

        updates.push(

            `email = $${values.length}`

        );
    }

    // ========================================
    // VALIDASI PERUBAHAN
    // ========================================

    if (updates.length === 0) {

        throw createError(

            400,

            "Data profil wajib diisi.",

            "INVALID_PROFILE_DATA"

        );
    }

    values.push(ownerId);

    const ownerPosition =
        values.length;

    try {

        // Identitas pengguna hanya berasal
        // dari Access Token.
        //
        // Password, refresh token, ID pengguna,
        // dan data keuangan tidak ikut berubah.
        //
        // Keunikan email dijamin oleh
        // UNIQUE constraint pada tabel users.

        const result = await pool.query(

            `
            UPDATE users

            SET

                ${updates.join(", ")}

            WHERE id = $${ownerPosition}

            RETURNING

                id,
                name,
                email
            `,

            values

        );

        if (result.rowCount === 0) {

            throw userNotFound();
        }

        return formatProfile(
            result.rows[0]
        );

    } catch (error) {

        // PostgreSQL unique violation.
        // Mencegah penggunaan email yang
        // sudah dimiliki akun lain.

        if (error.code === "23505") {

            throw emailAlreadyExists();
        }

        // PostgreSQL validation errors.

        if (

            error.code === "22001" ||

            error.code === "23514" ||

            error.code === "23502"

        ) {

            throw createError(

                400,

                "Data profil tidak memenuhi ketentuan yang berlaku.",

                "INVALID_PROFILE_DATA"

            );
        }

        throw error;
    }
}

// ============================================
// EXPORT PROFILE SERVICE
// ============================================

module.exports = {

    getProfile,

    updateProfile

};
