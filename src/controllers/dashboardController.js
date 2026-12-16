
const dashboardService = require(
    "../services/dashboardService"
);

// ============================================
// DAFTAR ERROR DASHBOARD
// ============================================

const DASHBOARD_ERRORS = Object.freeze({

    INVALID_DASHBOARD_PERIOD: {

        status: 400,

        message:
            "Periode dashboard tidak valid."

    },

    USER_NOT_FOUND: {

        status: 404,

        message:
            "Pengguna tidak ditemukan."

    }

});

// ============================================
// PENANGANAN ERROR DASHBOARD
// ============================================

function handleDashboardError(
    error,
    res,
    next
) {

    const knownError = Object.hasOwn(

        DASHBOARD_ERRORS,

        error.code

    )

        ? DASHBOARD_ERRORS[error.code]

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
// LIHAT RINGKASAN DASHBOARD
// GET /api/dashboard
// REQ-F37, REQ-F39
// ============================================

async function getDashboard(
    req,
    res,
    next
) {

    try {

        // Identitas pengguna hanya berasal
        // dari Access Token yang valid.

        const userId = req.user.id;

        const {

            month,

            year

        } = req.validatedData;

        // Mengambil ringkasan keuangan
        // berdasarkan akun dan periode.

        const dashboard =
            await dashboardService.getDashboard(

                userId,

                {

                    month,

                    year

                }

            );

        // Mencegah penyimpanan cache
        // informasi keuangan pribadi.

        res.setHeader(
            "Cache-Control",
            "no-store"
        );

        return res.status(200).json({

            success: true,

            message:
                "Ringkasan dashboard berhasil diperoleh.",

            data: dashboard

        });

    } catch (error) {

        return handleDashboardError(

            error,

            res,

            next

        );
    }
}

// ============================================
// EXPORT DASHBOARD CONTROLLER
// ============================================

module.exports = {

    getDashboard

};
