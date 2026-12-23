const { body } = require("express-validator");

// PostgreSQL NUMERIC(15,2). Pertahankan nilai desimal sebagai string.
const AMOUNT_FORMAT = /^\d{1,13}(?:\.\d{1,2})?$/;
const MIN_AMOUNT = 1000;

function moneyValidation(field, label, { optional = false, allowZero = false } = {}) {
    const validator = body(field);
    if (optional) validator.optional();

    return validator
        .custom((value) => {
            if (value === "" || value == null) {
                throw new Error(`${label} wajib diisi.`);
            }
            if (typeof value !== "number" && typeof value !== "string") {
                throw new Error(`${label} harus berupa angka.`);
            }

            const amount = String(value);
            if (!AMOUNT_FORMAT.test(amount)) {
                throw new Error(
                    `${label} tidak valid. Gunakan maksimal 13 digit dan 2 angka desimal.`
                );
            }

            // Hanya progres tabungan yang boleh dimulai dari nol.
            if (!allowZero && Number.parseInt(amount, 10) < MIN_AMOUNT) {
                throw new Error(`${label} minimal Rp1.000.`);
            }
            return true;
        })
        .bail()
        .customSanitizer(value => String(value));
}

module.exports = moneyValidation;
