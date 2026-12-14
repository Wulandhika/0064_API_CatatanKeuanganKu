
require("dotenv").config({ quiet: true });

const { Pool } = require("pg");

// ============================================
// VALIDASI KONFIGURASI DATABASE
// ============================================

const requiredEnv = [
    "DB_HOST",
    "DB_PORT",
    "DB_NAME",
    "DB_USER",
    "DB_PASSWORD"
];

for (const key of requiredEnv) {
    if (!process.env[key]) {
        throw new Error(
            `Konfigurasi ${key} belum diisi pada file .env`
        );
    }
}

const dbPort = Number(process.env.DB_PORT);

if (
    !Number.isInteger(dbPort) ||
    dbPort < 1 ||
    dbPort > 65535
) {
    throw new Error("Port PostgreSQL tidak valid.");
}

// ============================================
// KONFIGURASI CONNECTION POOL
// ============================================

const pool = new Pool({
    host: process.env.DB_HOST,
    port: dbPort,
    database: process.env.DB_NAME,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,

    max: 10,
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 5000,

    ssl: false
});

// ============================================
// PENANGANAN ERROR DATABASE
// ============================================

pool.on("error", (error) => {
    console.error(
        "PostgreSQL connection error:",
        error.message
    );
});

// ============================================
// PENGUJIAN KONEKSI DATABASE
// ============================================

async function testConnection() {
    const result = await pool.query(
        "SELECT current_database() AS database"
    );

    console.log("PostgreSQL connected successfully!");
    console.log("Database:", result.rows[0].database);

    return true;
}

// ============================================
// EXPORT DATABASE
// ============================================

module.exports = {
    pool,
    testConnection
};
