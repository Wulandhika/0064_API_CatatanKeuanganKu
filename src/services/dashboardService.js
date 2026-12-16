
const { pool } = require("../config/db");

const {
    validateUserId
} = require("../utils/token");

// ============================================
// KONSTANTA DASHBOARD
// ============================================

const TIME_ZONE = "Asia/Jakarta";

// ============================================
// CUSTOM ERROR
// ============================================

function createError(status, message, code) {

    const error = new Error(message);

    error.status = status;
    error.code = code;

    return error;
}

// ============================================
// PERIODE BULAN BERJALAN
// ============================================

function getCurrentPeriod() {

    const formatter = new Intl.DateTimeFormat(

        "en-GB",

        {

            timeZone: TIME_ZONE,

            month: "numeric",

            year: "numeric"

        }

    );

    const parts =
        formatter.formatToParts(new Date());

    const month = Number(

        parts.find(
            part => part.type === "month"
        ).value

    );

    const year = Number(

        parts.find(
            part => part.type === "year"
        ).value

    );

    return {

        month,

        year

    };
}

// ============================================
// MENENTUKAN PERIODE DASHBOARD
// ============================================

function resolvePeriod(filters = {}) {

    const currentPeriod =
        getCurrentPeriod();

    const hasMonth =
        filters.month !== undefined;

    const hasYear =
        filters.year !== undefined;

    if (hasMonth !== hasYear) {

        throw createError(

            400,

            "Bulan dan tahun harus diisi secara bersamaan.",

            "INVALID_DASHBOARD_PERIOD"

        );
    }

    const month = hasMonth

        ? Number(filters.month)

        : currentPeriod.month;

    const year = hasYear

        ? Number(filters.year)

        : currentPeriod.year;

    if (

        !Number.isInteger(month) ||

        month < 1 ||

        month > 12 ||

        !Number.isInteger(year) ||

        year < 1900 ||

        year > 9999

    ) {

        throw createError(

            400,

            "Periode dashboard tidak valid.",

            "INVALID_DASHBOARD_PERIOD"

        );
    }

    return {

        month,

        year

    };
}

// ============================================
// LABEL PERIODE BAHASA INDONESIA
// ============================================

function getPeriodLabel(month, year) {

    const MONTH_NAMES = [

        "Januari",
        "Februari",
        "Maret",
        "April",
        "Mei",
        "Juni",
        "Juli",
        "Agustus",
        "September",
        "Oktober",
        "November",
        "Desember"

    ];

    return `${MONTH_NAMES[month - 1]} ${year}`;
}

// ============================================
// FORMAT RESPONSE DASHBOARD
// ============================================

function formatDashboard(
    data,
    month,
    year
) {

    return {

        user: {

            id: validateUserId(
                data.user_id
            ),

            name:
                data.user_name

        },

        period: {

            month,

            year,

            label:
                getPeriodLabel(month, year)

        },

        summary: {

            total_income:
                String(data.total_income),

            total_expense:
                String(data.total_expense),

            balance:
                String(data.balance),

            total_transactions:
                Number(data.total_transactions)

        },

        budgets: {

            total_budgets:
                Number(data.total_budgets),

            total_budget:
                String(data.total_budget),

            used_budget:
                String(data.used_budget),

            remaining_budget:
                String(data.remaining_budget),

            usage_percentage:
                Number(data.budget_usage_percentage),

            exceeded_budgets:
                Number(data.exceeded_budgets)

        },

        savings_goals: {

            total_goals:
                Number(data.total_goals),

            active_goals:
                Number(data.active_goals),

            completed_goals:
                Number(data.completed_goals),

            total_target_amount:
                String(data.total_target_amount),

            total_current_amount:
                String(data.total_current_amount)

        },

        bills: {

            total_bills:
                Number(data.total_bills),

            unpaid_bills:
                Number(data.unpaid_bills),

            paid_bills:
                Number(data.paid_bills),

            total_unpaid_amount:
                String(data.total_unpaid_amount),

            total_paid_amount:
                String(data.total_paid_amount)

        }

    };
}

// ============================================
// AMBIL RINGKASAN DASHBOARD
// GET /api/dashboard
// REQ-F37, REQ-F39
// ============================================

async function getDashboard(
    userId,
    filters = {}
) {

    // Identitas pengguna berasal dari
    // Access Token yang sudah diverifikasi.

    const ownerId =
        validateUserId(userId);

    const {

        month,

        year

    } = resolvePeriod(filters);

    // Seluruh ringkasan dihitung dalam
    // satu query agar pembacaan konsisten.

    const result = await pool.query(

        `
        WITH

        selected_period AS (

            SELECT

                MAKE_DATE(

                    $3::integer,

                    $2::integer,

                    1

                ) AS start_date,

                MAKE_DATE(

                    $3::integer,

                    $2::integer,

                    1

                ) + INTERVAL '1 month'

                    AS end_date

        ),

        -- ====================================
        -- TRANSAKSI MILIK PENGGUNA
        -- ====================================

        period_transactions AS (

            SELECT

                t.id,

                t.category_id,

                t.amount,

                c.type

            FROM transactions t

            INNER JOIN categories c

                ON c.id = t.category_id

                AND c.user_id = t.user_id

            CROSS JOIN selected_period p

            WHERE t.user_id = $1

              AND t.transaction_date >=
                  p.start_date

              AND t.transaction_date <
                  p.end_date

        ),

        -- ====================================
        -- RINGKASAN PEMASUKAN DAN PENGELUARAN
        -- ====================================

        transaction_summary AS (

            SELECT

                COALESCE(

                    SUM(amount) FILTER (

                        WHERE type = 'income'

                    ),

                    0.00::numeric

                ) AS total_income,

                COALESCE(

                    SUM(amount) FILTER (

                        WHERE type = 'expense'

                    ),

                    0.00::numeric

                ) AS total_expense,

                COUNT(*) AS total_transactions

            FROM period_transactions

        ),

        -- ====================================
        -- PEMAKAIAN PER KATEGORI
        -- ====================================

        category_spending AS (

            SELECT

                category_id,

                SUM(amount) AS used_amount

            FROM period_transactions

            WHERE type = 'expense'

            GROUP BY category_id

        ),

        -- ====================================
        -- ANGGARAN PERIODE TERPILIH
        -- ====================================

        period_budgets AS (

            SELECT

                b.id,

                b.limit_amount,

                COALESCE(

                    cs.used_amount,

                    0.00::numeric

                ) AS used_amount

            FROM budgets b

            INNER JOIN categories c

                ON c.id = b.category_id

                AND c.user_id = b.user_id

                AND c.type = 'expense'

            LEFT JOIN category_spending cs

                ON cs.category_id = b.category_id

            WHERE b.user_id = $1

              AND b.month = $2

              AND b.year = $3

        ),

        -- ====================================
        -- RINGKASAN ANGGARAN
        -- ====================================

        budget_summary AS (

            SELECT

                COUNT(*) AS total_budgets,

                COALESCE(

                    SUM(limit_amount),

                    0.00::numeric

                ) AS total_budget,

                COALESCE(

                    SUM(used_amount),

                    0.00::numeric

                ) AS used_budget,

                COUNT(*) FILTER (

                    WHERE used_amount >
                          limit_amount

                ) AS exceeded_budgets

            FROM period_budgets

        ),

        -- ====================================
        -- RINGKASAN TARGET TABUNGAN
        -- ====================================

        savings_summary AS (

            SELECT

                COUNT(*) AS total_goals,

                COUNT(*) FILTER (

                    WHERE current_amount <
                          target_amount

                ) AS active_goals,

                COUNT(*) FILTER (

                    WHERE current_amount >=
                          target_amount

                ) AS completed_goals,

                COALESCE(

                    SUM(target_amount),

                    0.00::numeric

                ) AS total_target_amount,

                COALESCE(

                    SUM(current_amount),

                    0.00::numeric

                ) AS total_current_amount

            FROM savings_goals

            WHERE user_id = $1

        ),

        -- ====================================
        -- RINGKASAN TAGIHAN
        -- ====================================

        bill_summary AS (

            SELECT

                COUNT(*) AS total_bills,

                COUNT(*) FILTER (

                    WHERE status = 'belum_lunas'

                ) AS unpaid_bills,

                COUNT(*) FILTER (

                    WHERE status = 'lunas'

                ) AS paid_bills,

                COALESCE(

                    SUM(amount) FILTER (

                        WHERE status = 'belum_lunas'

                    ),

                    0.00::numeric

                ) AS total_unpaid_amount,

                COALESCE(

                    SUM(amount) FILTER (

                        WHERE status = 'lunas'

                    ),

                    0.00::numeric

                ) AS total_paid_amount

            FROM bills

            WHERE user_id = $1

        )

        -- ====================================
        -- HASIL AKHIR DASHBOARD
        -- ====================================

        SELECT

            u.id AS user_id,

            u.name AS user_name,

            ts.total_income,

            ts.total_expense,

            (

                ts.total_income -

                ts.total_expense

            ) AS balance,

            ts.total_transactions,

            bs.total_budgets,

            bs.total_budget,

            bs.used_budget,

            (

                bs.total_budget -

                bs.used_budget

            ) AS remaining_budget,

            COALESCE(

                ROUND(

                    (

                        bs.used_budget /

                        NULLIF(bs.total_budget, 0)

                    ) * 100,

                    2

                ),

                0.00::numeric

            ) AS budget_usage_percentage,

            bs.exceeded_budgets,

            ss.total_goals,

            ss.active_goals,

            ss.completed_goals,

            ss.total_target_amount,

            ss.total_current_amount,

            bil.total_bills,

            bil.unpaid_bills,

            bil.paid_bills,

            bil.total_unpaid_amount,

            bil.total_paid_amount

        FROM users u

        CROSS JOIN transaction_summary ts

        CROSS JOIN budget_summary bs

        CROSS JOIN savings_summary ss

        CROSS JOIN bill_summary bil

        WHERE u.id = $1

        LIMIT 1
        `,

        [

            ownerId,

            month,

            year

        ]

    );

    if (result.rowCount === 0) {

        throw createError(

            404,

            "Pengguna tidak ditemukan.",

            "USER_NOT_FOUND"

        );
    }

    return formatDashboard(

        result.rows[0],

        month,

        year

    );
}

// ============================================
// EXPORT DASHBOARD SERVICE
// ============================================

module.exports = {

    getDashboard

};
