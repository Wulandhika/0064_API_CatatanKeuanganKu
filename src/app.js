
require("dotenv").config({ quiet: true });

const express = require("express");
const helmet = require("helmet");
const cors = require("cors");
const { rateLimit } = require("express-rate-limit");

const { pool } = require("./config/db");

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
        message: "Terlalu banyak permintaan. Silakan coba lagi nanti."
    }
});

app.use("/api", apiLimiter);

// ============================================
// ROOT ENDPOINT
// ============================================

app.get("/", (req, res) => {
    return res.status(200).json({
        success: true,
        message: "Selamat datang di API CatatanKeuanganKu",
        application: "CatatanKeuanganKu",
        version: "1.0.0"
    });
});

// ============================================
// HEALTH CHECK
// ============================================

app.get("/api/v1/health", async (req, res) => {
    try {
        await pool.query("SELECT 1");

        return res.status(200).json({
            success: true,
            message: "Server dan database berjalan dengan baik",
            server: "online",
            database: "connected"
        });

    } catch (error) {

        console.error(
            "Health check error:",
            error.message
        );

        return res.status(503).json({
            success: false,
            message: "Database belum terhubung",
            server: "online",
            database: "disconnected"
        });
    }
});

// ============================================
// API ROUTES
// ============================================

// Route autentikasi akan ditambahkan di sini.

// Route kategori akan ditambahkan di sini.

// Route transaksi akan ditambahkan di sini.

// Route target tabungan akan ditambahkan di sini.

// Route anggaran akan ditambahkan di sini.

// Route tagihan akan ditambahkan di sini.

// Route dashboard akan ditambahkan di sini.

// Route profil akan ditambahkan di sini.

// ============================================
// NOT FOUND HANDLER
// ============================================

app.use((req, res) => {

    return res.status(404).json({
        success: false,
        message: "Endpoint tidak ditemukan"
    });
});

// ============================================
// GLOBAL ERROR HANDLER
// ============================================

app.use((error, req, res, next) => {

    console.error("Application error:", error.message);

    if (res.headersSent) {
        return next(error);
    }

    if (error.type === "entity.parse.failed") {

        return res.status(400).json({
            success: false,
            message: "Format JSON tidak valid"
        });
    }

    if (error.type === "entity.too.large") {

        return res.status(413).json({
            success: false,
            message: "Ukuran request terlalu besar"
        });
    }

    const status = error.status || error.statusCode;

    if (
        Number.isInteger(status) &&
        status >= 400 &&
        status < 500
    ) {
        return res.status(status).json({
            success: false,
            message: "Permintaan tidak dapat diproses"
        });
    }

    return res.status(500).json({
        success: false,
        message: "Terjadi kesalahan pada server"
    });
});

// ============================================
// EXPORT APPLICATION
// ============================================

module.exports = app;
