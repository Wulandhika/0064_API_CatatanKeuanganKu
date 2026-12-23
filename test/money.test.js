const test = require("node:test");
const assert = require("node:assert/strict");
const moneyValidation = require("../src/validations/moneyValidation");

test("Validasi nominal menolak format ambigu dan nilai non-skalar", async () => {
    const validator = moneyValidation("amount", "Nominal");
    for (const amount of ["000999.99", "1e3", true, [1000], {}, "1000,01", "1000.", " 1000", "1000.000"]) {
        const result = await validator.run({ body: { amount } });
        assert.equal(result.isEmpty(), false);
    }
});

test("PATCH membedakan field yang tidak dikirim dari nilai kosong", async () => {
    const validator = moneyValidation("amount", "Nominal", { optional: true });
    assert.ok((await validator.run({ body: {} })).isEmpty());
    for (const amount of [null, ""]) {
        assert.ok(!(await validator.run({ body: { amount } })).isEmpty());
    }
});
