require("dotenv").config({ quiet: true });

const app = require("./app");

const {
    pool,
    testConnection
} = require("./config/db");

// ============================================
// KONFIGURASI SERVER
// ============================================

const PORT = Number(process.env.PORT || 3000);

const HOST = process.env.HOST || "127.0.0.1";

let server = null;

let isShuttingDown = false;

// ============================================
// VALIDASI PORT
// ============================================

function validatePort() {

    if (
        !Number.isInteger(PORT) ||
        PORT < 1 ||
        PORT > 65535
    ) {

        throw new Error(
            "Konfigurasi PORT tidak valid."
        );
    }
}

// ============================================
// MENJALANKAN SERVER
// ============================================

async function startServer() {

    try {

        validatePort();

        // Memastikan database terhubung
        // sebelum server dijalankan.

        await testConnection();

        server = app.listen(PORT, HOST, () => {

            console.log("");
            console.log(
                "============================================"
            );
            console.log(
                "      CATATANKEUANGANKU REST API"
            );
            console.log(
                "============================================"
            );
            console.log("Status   : Online");
            console.log(
                `Port     : ${PORT}`
            );
            console.log(
                `Mode     : ${process.env.NODE_ENV || "development"}`
            );
            console.log(
                `Base URL : http://${HOST}:${PORT}`
            );
            console.log(
                `Health   : http://${HOST}:${PORT}/api/v1/health`
            );
            console.log(
                "Database : PostgreSQL"
            );
            console.log(
                "============================================"
            );
        });

        server.on("error", async (error) => {

            if (error.code === "EADDRINUSE") {

                console.error(
                    `Port ${PORT} sedang digunakan aplikasi lain.`
                );

            } else {

                console.error(
                    "Server error:",
                    error.message
                );
            }

            await shutdown("SERVER_ERROR", 1);
        });

    } catch (error) {

        console.error(
            "Gagal menjalankan server:",
            error.message
        );

        await shutdown("STARTUP_ERROR", 1);
    }
}

// ============================================
// GRACEFUL SHUTDOWN
// ============================================

async function shutdown(signal, exitCode = 0) {

    if (isShuttingDown) {
        return;
    }

    isShuttingDown = true;

    console.log("");
    console.log(
        `Menghentikan server: ${signal}`
    );

    const forceShutdown = setTimeout(() => {

        console.error(
            "Server dihentikan karena melebihi batas waktu."
        );

        process.exit(1);

    }, 10000);

    forceShutdown.unref();

    try {

        if (server && server.listening) {

            await new Promise((resolve, reject) => {

                server.close((error) => {

                    if (error) {
                        reject(error);
                    } else {
                        resolve();
                    }
                });
            });
        }

        await pool.end();

        console.log(
            "Koneksi PostgreSQL berhasil ditutup."
        );

        console.log(
            "Server berhasil dihentikan."
        );

        clearTimeout(forceShutdown);

        process.exit(exitCode);

    } catch (error) {

        console.error(
            "Shutdown error:",
            error.message
        );

        clearTimeout(forceShutdown);

        process.exit(1);
    }
}

// ============================================
// PROCESS SIGNAL HANDLER
// ============================================

process.on("SIGINT", () => {
    shutdown("SIGINT");
});

process.on("SIGTERM", () => {
    shutdown("SIGTERM");
});

// ============================================
// START APPLICATION
// ============================================

startServer();