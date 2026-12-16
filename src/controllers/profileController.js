
const profileService = require(
    "../services/profileService"
);

// ============================================
// DAFTAR ERROR PROFIL
// ============================================

const PROFILE_ERRORS = Object.freeze({

    USER_NOT_FOUND: {

        status: 404,

        message:
            "Pengguna tidak ditemukan."

    },

    EMAIL_ALREADY_EXISTS: {

        status: 409,

        message:
            "Email sudah digunakan oleh akun lain."

    },

    INVALID_PROFILE_DATA: {

        status: 400,

        message:
            "Data profil tidak memenuhi ketentuan yang berlaku."

    }

});

// ============================================
// PENANGANAN ERROR PROFIL
// ============================================

function handleProfileError(
    error,
    res,
    next
) {

    const knownError = Object.hasOwn(

        PROFILE_ERRORS,

        error.code

    )

        ? PROFILE_ERRORS[error.code]

        : null;

    if (
        knownError &&
        error.status === knownError.status
    ) {

        return res.status(
            knownError.status
        ).json({

            success: false,

            message: knownError.message,

            code: error.code

        });
    }

    return next(error);
}

// ============================================
// LIHAT PROFIL PENGGUNA
// GET /api/me
// REQ-F38
// ============================================

async function getProfile(
    req,
    res,
    next
) {

    try {

        // Identitas pengguna berasal dari
        // Access Token yang telah diverifikasi.

        const userId = req.user.id;

        const profile =
            await profileService.getProfile(
                userId
            );

        // Mencegah penyimpanan cache
        // informasi pribadi pengguna.

        res.setHeader(
            "Cache-Control",
            "no-store"
        );

        return res.status(200).json({

            success: true,

            message:
                "Profil pengguna berhasil diperoleh.",

            data: profile

        });

    } catch (error) {

        return handleProfileError(

            error,

            res,

            next

        );
    }
}

// ============================================
// UBAH PROFIL PENGGUNA
// PATCH /api/me
// REQ-F38
// ============================================

async function updateProfile(
    req,
    res,
    next
) {

    try {

        const userId = req.user.id;

        const {

            name,

            email

        } = req.validatedData;

        const updatedData = {};

        // Hanya nama dan email
        // yang boleh diperbarui.

        if (name !== undefined) {

            updatedData.name = name;
        }

        if (email !== undefined) {

            updatedData.email = email;
        }

        // ID pengguna, password, token,
        // dan data keuangan tidak ikut berubah.

        const profile =
            await profileService.updateProfile(

                userId,

                updatedData

            );

        res.setHeader(
            "Cache-Control",
            "no-store"
        );

        return res.status(200).json({

            success: true,

            message:
                "Profil pengguna berhasil diperbarui.",

            data: profile

        });

    } catch (error) {

        return handleProfileError(

            error,

            res,

            next

        );
    }
}

// ============================================
// EXPORT PROFILE CONTROLLER
// ============================================

module.exports = {

    getProfile,

    updateProfile

};
