
const { pool } = require("../config/db");

const {
    validateUserId
} = require("../utils/token");

// ============================================
// CUSTOM BILL ERROR
// ============================================

function createError(status, message, code) {

    const error = new Error(message);

    error.status = status;
    error.code = code;

    return error;
}

function billNotFound() {

    return createError(

        404,

        "Tagihan tidak ditemukan.",

        "BILL_NOT_FOUND"

    );
}

// ============================================
// FIELD TAGIHAN
// ============================================

const BILL_FIELDS = `

    id,
    user_id,
    bill_name,
    amount,

    TO_CHAR(
        due_date,
        'YYYY-MM-DD'
    ) AS due_date,

    status,
    notes,
    created_at,
    updated_at

`;

// ============================================
// FORMAT DATA TAGIHAN
// ============================================

function formatBill(bill) {

    return {

        id: validateUserId(
            bill.id
        ),

        user_id: validateUserId(
            bill.user_id
        ),

        bill_name:
            bill.bill_name,

        amount:
            String(bill.amount),

        due_date:
            bill.due_date,

        status:
            bill.status,

        notes:
            bill.notes ?? null,

        created_at:
            bill.created_at,

        updated_at:
            bill.updated_at

    };
}

// ============================================
// PENANGANAN ERROR DATABASE
// ============================================

function handleDatabaseError(error) {

    const validationErrors = [

        "22001",
        "22003",
        "22007",
        "22008",
        "23514",
        "23502"

    ];

    if (validationErrors.includes(error.code)) {

        throw createError(

            400,

            "Data tagihan tidak memenuhi ketentuan yang berlaku.",

            "INVALID_BILL_DATA"

        );
    }

    throw error;
}

// ============================================
// TAMBAH TAGIHAN
// POST /api/bills
// REQ-F31
// ============================================

async function createBill(
    userId,
    data
) {

    const ownerId =
        validateUserId(userId);

    try {

        // Status awal selalu belum_lunas.
        // User tidak dapat menentukan user_id
        // atau status awal melalui request.

        const result = await pool.query(

            `
            INSERT INTO bills (

                user_id,
                bill_name,
                amount,
                due_date,
                status,
                notes

            )

            VALUES (

                $1,
                $2,
                $3,
                $4,
                'belum_lunas',
                $5

            )

            RETURNING ${BILL_FIELDS}
            `,

            [

                ownerId,

                data.bill_name,

                data.amount,

                data.due_date,

                data.notes ?? null

            ]

        );

        return formatBill(
            result.rows[0]
        );

    } catch (error) {

        return handleDatabaseError(error);
    }
}

// ============================================
// LIHAT DAFTAR, CARI, DAN FILTER TAGIHAN
// GET /api/bills
// REQ-F32, REQ-F35
// ============================================

async function getBills(
    userId,
    filters = {}
) {

    const ownerId =
        validateUserId(userId);

    const {

        q,

        status,

        start_date,

        end_date

    } = filters;

    const values = [
        ownerId
    ];

    const conditions = [
        "user_id = $1"
    ];

    // ========================================
    // PENCARIAN NAMA TAGIHAN
    // ========================================

    if (
        typeof q === "string" &&
        q.trim()
    ) {

        values.push(
            q.trim()
        );

        conditions.push(

            `STRPOS(
                LOWER(bill_name),
                LOWER($${values.length}::text)
            ) > 0`

        );
    }

    // ========================================
    // FILTER STATUS
    // ========================================

    if (status !== undefined) {

        values.push(status);

        conditions.push(

            `status = $${values.length}`

        );
    }

    // ========================================
    // FILTER TANGGAL AWAL
    // ========================================

    if (start_date !== undefined) {

        values.push(start_date);

        conditions.push(

            `due_date >= $${values.length}::date`

        );
    }

    // ========================================
    // FILTER TANGGAL AKHIR
    // ========================================

    if (end_date !== undefined) {

        values.push(end_date);

        conditions.push(

            `due_date <= $${values.length}::date`

        );
    }

    const result = await pool.query(

        `
        SELECT

            ${BILL_FIELDS}

        FROM bills

        WHERE ${conditions.join(" AND ")}

        ORDER BY

            CASE

                WHEN status = 'belum_lunas'
                    THEN 0

                ELSE 1

            END ASC,

            due_date ASC,

            created_at DESC,

            id DESC
        `,

        values

    );

    return result.rows.map(
        formatBill
    );
}

// ============================================
// LIHAT DETAIL TAGIHAN
// GET /api/bills/:id
// REQ-F32
// ============================================

async function getBillById(
    userId,
    billId
) {

    const ownerId =
        validateUserId(userId);

    const id =
        validateUserId(billId);

    const result = await pool.query(

        `
        SELECT

            ${BILL_FIELDS}

        FROM bills

        WHERE id = $1

          AND user_id = $2

        LIMIT 1
        `,

        [

            id,

            ownerId

        ]

    );

    if (result.rowCount === 0) {

        throw billNotFound();
    }

    return formatBill(
        result.rows[0]
    );
}

// ============================================
// UBAH TAGIHAN
// PATCH /api/bills/:id
// REQ-F33, REQ-F36
// ============================================

async function updateBill(
    userId,
    billId,
    data
) {

    const ownerId =
        validateUserId(userId);

    const id =
        validateUserId(billId);

    // Hanya field yang diizinkan
    // yang dapat diperbarui.

    const allowedFields = [

        "bill_name",

        "amount",

        "due_date",

        "status",

        "notes"

    ];

    const values = [];

    const updates = [];

    for (const field of allowedFields) {

        if (data[field] !== undefined) {

            values.push(
                data[field]
            );

            updates.push(

                `${field} = $${values.length}`

            );
        }
    }

    if (updates.length === 0) {

        throw createError(

            400,

            "Data tagihan wajib diisi.",

            "INVALID_BILL_DATA"

        );
    }

    values.push(id);

    const idPosition =
        values.length;

    values.push(ownerId);

    const ownerPosition =
        values.length;

    try {

        // UPDATE hanya berlaku untuk tagihan
        // milik pengguna yang sedang login.
        //
        // Perubahan status tidak membuat transaksi,
        // tidak mengurangi saldo, dan tidak
        // memproses pembayaran.

        const result = await pool.query(

            `
            UPDATE bills

            SET

                ${updates.join(", ")}

            WHERE id = $${idPosition}

              AND user_id = $${ownerPosition}

            RETURNING ${BILL_FIELDS}
            `,

            values

        );

        if (result.rowCount === 0) {

            throw billNotFound();
        }

        return formatBill(
            result.rows[0]
        );

    } catch (error) {

        return handleDatabaseError(error);
    }
}

// ============================================
// HAPUS TAGIHAN
// DELETE /api/bills/:id
// REQ-F34
// ============================================

async function deleteBill(
    userId,
    billId
) {

    const ownerId =
        validateUserId(userId);

    const id =
        validateUserId(billId);

    // Hanya menghapus catatan tagihan.
    // Tidak mengubah transaksi atau saldo.

    const result = await pool.query(

        `
        DELETE FROM bills

        WHERE id = $1

          AND user_id = $2

        RETURNING id
        `,

        [

            id,

            ownerId

        ]

    );

    if (result.rowCount === 0) {

        throw billNotFound();
    }

    return {

        id: validateUserId(
            result.rows[0].id
        )

    };
}

// ============================================
// EXPORT BILL SERVICE
// ============================================

module.exports = {

    createBill,

    getBills,

    getBillById,

    updateBill,

    deleteBill

};
