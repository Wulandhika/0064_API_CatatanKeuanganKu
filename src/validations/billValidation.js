
const {
    body,
    param,
    query
} = require("express-validator");

const {
    validateUserId
} = require("../utils/token");

// ============================================
// KONSTANTA TAGIHAN
// ============================================

const CREATE_FIELDS = [

    "bill_name",
    "amount",
    "due_date",
    "notes"

];

const UPDATE_FIELDS = [

    ...CREATE_FIELDS,
    "status"

];

const REQUIRED_FIELDS = [

    "bill_name",
    "amount",
    "due_date"

];

const BILL_STATUSES = [

    "belum_lunas",
    "lunas"

];

// ============================================
// VALIDASI REQUEST BODY
// ============================================

function validateBodyFields(isCreate = false) {

    return body().custom((value) => {

        if (
            !value ||
            typeof value !== "object" ||
            Array.isArray(value)
        ) {

            throw new Error(
                "Data tagihan tidak valid."
            );
        }

        const fields = Object.keys(value);

        if (fields.length === 0) {

            throw new Error(
                "Data tagihan wajib diisi."
            );
        }

        const allowedFields = isCreate

            ? CREATE_FIELDS

            : UPDATE_FIELDS;

        if (
            fields.some(
                field => !allowedFields.includes(field)
            )
        ) {

            throw new Error(
                "Terdapat field tagihan yang tidak diizinkan."
            );
        }

        if (
            isCreate &&
            REQUIRED_FIELDS.some(
                field => !Object.hasOwn(value, field)
            )
        ) {

            throw new Error(
                "Nama tagihan, nominal, dan tanggal jatuh tempo wajib diisi."
            );
        }

        return true;
    });
}

// ============================================
// VALIDASI ID TAGIHAN
// ============================================

function isValidId(value) {

    if (
        typeof value !== "string" &&
        typeof value !== "number"
    ) {

        return false;
    }

    try {

        validateUserId(value);

        return true;

    } catch {

        return false;
    }
}

function billIdValidation() {

    return param("id")

        .custom(isValidId)

        .withMessage(
            "ID tagihan tidak valid."
        )

        .bail()

        .customSanitizer(
            value => String(value)
        );
}

// ============================================
// VALIDASI NAMA TAGIHAN
// ============================================

function billNameValidation(
    isOptional = false
) {

    const validator = body("bill_name");

    if (isOptional) {

        validator.optional();
    }

    return validator

        .custom((value) => {

            if (typeof value !== "string") {

                throw new Error(
                    "Nama tagihan harus berupa teks."
                );
            }

            if (/[\p{Cc}\p{Cf}]/u.test(value)) {

                throw new Error(
                    "Nama tagihan mengandung karakter tidak valid."
                );
            }

            const name = value

                .trim()

                .replace(/\s+/g, " ");

            if (!name) {

                throw new Error(
                    "Nama tagihan wajib diisi."
                );
            }

            if ([...name].length > 120) {

                throw new Error(
                    "Nama tagihan maksimal 120 karakter."
                );
            }

            if (!/[\p{L}\p{N}]/u.test(name)) {

                throw new Error(
                    "Nama tagihan harus mengandung huruf atau angka."
                );
            }

            return true;
        })

        .bail()

        .customSanitizer(
            value => value.trim().replace(/\s+/g, " ")
        );
}

// ============================================
// VALIDASI NOMINAL TAGIHAN
// DECIMAL(15,2)
// ============================================

function amountValidation(
    isOptional = false
) {

    const validator = body("amount");

    if (isOptional) {

        validator.optional();
    }

    return validator

        .custom((value) => {

            if (
                typeof value !== "string" &&
                typeof value !== "number"
            ) {

                throw new Error(
                    "Nominal tagihan harus berupa angka."
                );
            }

            const amount = String(value);

            if (
                !/^\d{1,13}(\.\d{1,2})?$/.test(amount)
            ) {

                throw new Error(
                    "Nominal tagihan tidak valid atau melebihi batas maksimal."
                );
            }

            if (Number(amount) <= 0) {

                throw new Error(
                    "Nominal tagihan harus lebih dari nol."
                );
            }

            return true;
        })

        .bail()

        .customSanitizer(
            value => String(value)
        );
}

// ============================================
// VALIDASI TANGGAL KALENDER
// FORMAT YYYY-MM-DD
// ============================================

function isValidDate(value) {

    if (typeof value !== "string") {

        return false;
    }

    if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {

        return false;
    }

    const [year, month, day] =

        value.split("-").map(Number);

    if (
        year < 1 ||
        year > 9999 ||
        month < 1 ||
        month > 12 ||
        day < 1 ||
        day > 31
    ) {

        return false;
    }

    const date = new Date(
        `${value}T00:00:00.000Z`
    );

    if (Number.isNaN(date.getTime())) {

        return false;
    }

    return (
        date.toISOString().slice(0, 10) === value
    );
}

// ============================================
// VALIDASI TANGGAL JATUH TEMPO
// ============================================

function dueDateValidation(
    isOptional = false
) {

    const validator = body("due_date");

    if (isOptional) {

        validator.optional();
    }

    return validator

        .custom(isValidDate)

        .withMessage(
            "Tanggal jatuh tempo tidak valid. Gunakan format YYYY-MM-DD."
        );
}

// ============================================
// VALIDASI CATATAN OPSIONAL
// ============================================

function notesValidation() {

    return body("notes")

        .optional()

        .custom((value) => {

            if (value === null) {

                return true;
            }

            if (typeof value !== "string") {

                throw new Error(
                    "Catatan tagihan harus berupa teks."
                );
            }

            if (/[\p{Cc}\p{Cf}]/u.test(value)) {

                throw new Error(
                    "Catatan mengandung karakter tidak valid."
                );
            }

            if ([...value.trim()].length > 255) {

                throw new Error(
                    "Catatan tagihan maksimal 255 karakter."
                );
            }

            return true;
        })

        .bail()

        .customSanitizer((value) => {

            if (
                value === null ||
                value.trim() === ""
            ) {

                return null;
            }

            return value.trim();
        });
}

// ============================================
// VALIDASI STATUS TAGIHAN
// ============================================

function statusValidation() {

    return body("status")

        .optional()

        .custom((value) => {

            if (typeof value !== "string") {

                throw new Error(
                    "Status tagihan tidak valid."
                );
            }

            const status = value

                .trim()

                .toLowerCase();

            if (!BILL_STATUSES.includes(status)) {

                throw new Error(
                    "Status tagihan harus belum_lunas atau lunas."
                );
            }

            return true;
        })

        .bail()

        .customSanitizer(
            value => value.trim().toLowerCase()
        );
}

// ============================================
// VALIDASI TAMBAH TAGIHAN
// POST /api/bills
// REQ-F31
// ============================================

const createBillValidation = [

    validateBodyFields(true),

    billNameValidation(),

    amountValidation(),

    dueDateValidation(),

    notesValidation()

];

// ============================================
// VALIDASI DAFTAR, SEARCH, DAN FILTER
// GET /api/bills
// REQ-F32, REQ-F35
// ============================================

const listBillValidation = [

    // Pencarian berdasarkan nama tagihan.

    query("q")

        .optional()

        .isString()

        .withMessage(
            "Kata kunci pencarian harus berupa teks."
        )

        .bail()

        .trim()

        .isLength({
            max: 120
        })

        .withMessage(
            "Kata kunci pencarian maksimal 120 karakter."
        )

        .bail()

        .custom((value) => {

            if (/[\p{Cc}\p{Cf}]/u.test(value)) {

                throw new Error(
                    "Kata kunci mengandung karakter tidak valid."
                );
            }

            return true;
        }),

    // Filter status tagihan.

    query("status")

        .optional()

        .isString()

        .withMessage(
            "Filter status tagihan tidak valid."
        )

        .bail()

        .trim()

        .toLowerCase()

        .isIn(BILL_STATUSES)

        .withMessage(
            "Filter status harus belum_lunas atau lunas."
        ),

    // Filter tanggal jatuh tempo awal.

    query("start_date")

        .optional()

        .custom(isValidDate)

        .withMessage(
            "Tanggal awal tidak valid. Gunakan format YYYY-MM-DD."
        ),

    // Filter tanggal jatuh tempo akhir.

    query("end_date")

        .optional()

        .custom(isValidDate)

        .withMessage(
            "Tanggal akhir tidak valid. Gunakan format YYYY-MM-DD."
        )

        .bail()

        .custom((value, { req }) => {

            const startDate = req.query.start_date;

            if (

                isValidDate(startDate) &&

                value < startDate

            ) {

                throw new Error(
                    "Tanggal akhir tidak boleh lebih awal dari tanggal awal."
                );
            }

            return true;
        })

];

// ============================================
// VALIDASI DETAIL TAGIHAN
// GET /api/bills/:id
// REQ-F32
// ============================================

const detailBillValidation = [

    billIdValidation()

];

// ============================================
// VALIDASI UBAH TAGIHAN
// PATCH /api/bills/:id
// REQ-F33, REQ-F36
// ============================================

const updateBillValidation = [

    billIdValidation(),

    validateBodyFields(),

    billNameValidation(true),

    amountValidation(true),

    dueDateValidation(true),

    notesValidation(),

    statusValidation()

];

// ============================================
// VALIDASI HAPUS TAGIHAN
// DELETE /api/bills/:id
// REQ-F34
// ============================================

const deleteBillValidation = [

    billIdValidation()

];

// ============================================
// EXPORT BILL VALIDATION
// ============================================

module.exports = {

    createBillValidation,

    listBillValidation,

    detailBillValidation,

    updateBillValidation,

    deleteBillValidation

};
