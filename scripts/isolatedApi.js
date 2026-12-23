// Server khusus pengujian REST dan emulator. Tidak dipakai oleh src/index.js.
const { once } = require("node:events");
const { randomBytes } = require("node:crypto");

process.env.JWT_ACCESS_SECRET = randomBytes(48).toString("hex");
process.env.JWT_REFRESH_SECRET = randomBytes(48).toString("hex");

const { pool } = require("../src/config/db");
const app = require("../src/app");

async function startIsolatedApi() {
    // Seluruh request menggunakan satu koneksi. Jangan kembali ke public
    // walaupun sesi koneksi terputus dan tabel sementara hilang.
    pool.options.max = 1;
    pool.options.idleTimeoutMillis = 0;
    pool.options.options = "-c search_path=pg_temp";
    const result = await pool.query("SHOW search_path");
    if (result.rows[0].search_path !== "pg_temp") {
        throw new Error("Koneksi pengujian tidak terisolasi.");
    }

    const tables = ["users", "categories", "transactions", "savings_goals", "budgets", "bills"];
    for (const table of tables) {
        // INCLUDING IDENTITY membuat sequence terpisah untuk data pengujian.
        await pool.query(`CREATE TEMP TABLE ${table} (LIKE public.${table} INCLUDING ALL)`);
    }
    const server = app.listen(0, "127.0.0.1");
    server.prependListener("request", (_req, res) => {
        res.setHeader("X-Test-Database", "pg_temp");
    });
    await once(server, "listening");
    return server;
}

if (require.main === module) {
    startIsolatedApi().then(server => {
        console.log("Port API sementara untuk emulator:", server.address().port);
        const stop = () => server.close(() => pool.end());
        process.once("SIGINT", stop);
        process.once("SIGTERM", stop);
    }).catch(async error => {
        console.error("Gagal menjalankan API sementara.", error.code || error.name);
        await pool.end();
        process.exitCode = 1;
    });
}

module.exports = { startIsolatedApi, pool };
