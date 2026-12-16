
require("dotenv").config({ quiet: true });

const express = require("express");
const helmet = require("helmet");
const cors = require("cors");
const { rateLimit } = require("express-rate-limit");

const { pool } = require("./config/db");

// ============================================
// IMPORT API ROUTES
// ============================================

const authRoutes = require("./routes/authRoutes");
const categoryRoutes = require("./routes/categoryRoutes");
const transactionRoutes = require("./routes/transactionRoutes");
const savingsGoalRoutes = require("./routes/savingsGoalRoutes");
const budgetRoutes = require("./routes/budgetRoutes");
const billRoutes = require("./routes/billRoutes");
const dashboardRoutes = require("./routes/dashboardRoutes");
const profileRoutes = require("./routes/profileRoutes");

const app = express();

// ============================================
// KONFIGURASI KEAMANAN
// ============================================

app.disable("x-powered-by");

app.use(helmet());

app.use(
    cors({
        origin: false
    })
);

// ============================================
// KONFIGURASI REQUEST BODY
// ============================================

app.use(
    express.json({
        limit: "100kb"
    })
);

app.use(
    express.urlencoded({
        extended: false,
        limit: "100kb"
    })
);

// ============================================
// RATE LIMIT
// ============================================

const apiLimiter = rateLimit({

    windowMs: 15 * 60 * 1000,

    limit: 300,

    standardHeaders: "draft-7",

    legacyHeaders: false,

    message: {

        success: false,

        message:
            "Terlalu banyak permintaan. Silakan coba lagi nanti.",

        code: "API_RATE_LIMIT"

    }

});

app.use("/api", apiLimiter);

// ============================================
// ROOT ENDPOINT
// ============================================

app.get("/", (req, res) => {

    return res.status(200).json({

        success: true,

        message:
            "Selamat datang di API CatatanKeuanganKu",

        application: "CatatanKeuanganKu",

        version: "1.0.0"

    });
});

// ============================================
// HEALTH CHECK
// ============================================

async function healthCheck(req, res) {

    res.setHeader(
        "Cache-Control",
        "no-store"
    );

    try {

        await pool.query("SELECT 1");

        return res.status(200).json({

            success: true,

            message:
                "Server dan database berjalan dengan baik",

            server: "online",

            database: "connected"

        });

    } catch (error) {

        console.error(
            "Health check error:",
            error.code || "DATABASE_ERROR"
        );

        return res.status(503).json({

            success: false,

            message:
                "Database belum terhubung",

            server: "online",

            database: "disconnected"

        });
    }
}

// Endpoint health check utama.

app.get("/api/health", healthCheck);

// Mempertahankan endpoint pengujian sebelumnya.

app.get("/api/v1/health", healthCheck);

// ============================================
// API ROUTES
// Sesuai SRS FIX Bab 6.9
// ============================================

// 1. AUTENTIKASI

app.use("/api/auth", authRoutes);

// 2. KATEGORI

app.use("/api/categories", categoryRoutes);

// 3. TRANSAKSI

app.use("/api/transactions", transactionRoutes);

// 4. TARGET TABUNGAN

app.use("/api/savings-goals", savingsGoalRoutes);

// 5. ANGGARAN BULANAN

app.use("/api/budgets", budgetRoutes);

// 6. TAGIHAN

app.use("/api/bills", billRoutes);

// 7. DASHBOARD

app.use("/api/dashboard", dashboardRoutes);

// 8. PROFIL PENGGUNA

app.use("/api/me", profileRoutes);

// ============================================
// NOT FOUND HANDLER
// ============================================

app.use((req, res) => {

    return res.status(404).json({

        success: false,

        message: "Endpoint tidak ditemukan.",

        code: "ENDPOINT_NOT_FOUND"

    });
});

// ============================================
// GLOBAL ERROR HANDLER
// ============================================

app.use((error, req, res, next) => {

    // Tidak mencatat password, token,
    // request body, atau detail sensitif.

    console.error(

        "Application error:",

        error.name || "Error",

        error.code || error.type || "INTERNAL_ERROR"

    );

    if (res.headersSent) {

        return next(error);
    }

    // ========================================
    // FORMAT JSON TIDAK VALID
    // ========================================

    if (error.type === "entity.parse.failed") {

        return res.status(400).json({

            success: false,

            message: "Format JSON tidak valid.",

            code: "INVALID_JSON"

        });
    }

    // ========================================
    // REQUEST BODY TERLALU BESAR
    // ========================================

    if (error.type === "entity.too.large") {

        return res.status(413).json({

            success: false,

            message: "Ukuran request terlalu besar.",

            code: "PAYLOAD_TOO_LARGE"

        });
    }

    // ========================================
    // CLIENT ERROR
    // ========================================

    const status =
        error.status || error.statusCode;

    if (
        Number.isInteger(status) &&
        status >= 400 &&
        status < 500
    ) {

        return res.status(status).json({

            success: false,

            message: "Permintaan tidak dapat diproses.",

            code: "REQUEST_ERROR"

        });
    }

    // ========================================
    // INTERNAL SERVER ERROR
    // ========================================

    return res.status(500).json({

        success: false,

        message: "Terjadi kesalahan pada server.",

        code: "INTERNAL_SERVER_ERROR"

    });
});

// ============================================
// EXPORT APPLICATION
// ============================================

module.exports = app;
