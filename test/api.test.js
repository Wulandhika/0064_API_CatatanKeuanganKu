const test = require("node:test");
const assert = require("node:assert/strict");
const { randomBytes } = require("node:crypto");
const { startIsolatedApi, pool } = require("../scripts/isolatedApi");

test("REST API dengan akun dan tabel sementara", async t => {
    t.after(() => pool.end());
    const server = await startIsolatedApi();
    t.after(() => new Promise(resolve => server.close(resolve)));
    const base = `http://127.0.0.1:${server.address().port}/api`;

    async function request(method, path, token, body, expected = 200) {
        const response = await fetch(base + path, {
            method,
            headers: {
                "Content-Type": "application/json",
                ...(token && { Authorization: "Bearer " + token })
            },
            body: JSON.stringify(body)
        });
        const json = await response.json();
        assert.equal(response.status, expected, `${method} ${path}: HTTP ${response.status}, ${json.message}`);
        assert.equal(json.success, expected < 400);
        return expected < 400 ? json.data : json;
    }

    async function login(name) {
        const credentials = {
            email: name + "@example.com",
            password: randomBytes(18).toString("hex")
        };
        await request("POST", "/auth/register", null, { name, ...credentials }, 201);
        return request("POST", "/auth/login", null, credentials);
    }

    const owner = await login("Penguji");
    const second = await login("Pembanding");
    const other = second.access_token;
    const token = owner.access_token;
    const create = (path, body) => request("POST", path, token, body, 201);
    const patch = (path, body) => request("PATCH", path, token, body);
    const get = path => request("GET", path, token);
    const expense = await create("/categories", { name: "Makan", type: "expense" });
    const income = await create("/categories", { name: "Gaji", type: "income" });
    const leap = "2028-02-29";
    const records = [];
    const cases = [
        ["pemasukan", "/transactions", "amount", { category_id: income.id, transaction_date: leap }],
        ["pengeluaran", "/transactions", "amount", {
            category_id: expense.id, transaction_date: leap, description: "Belanja"
        }],
        ["target", "/savings-goals", "target_amount", { goal_name: "Dana darurat", target_date: leap }],
        ["anggaran", "/budgets", "limit_amount", { category_id: expense.id, month: 2, year: 2028 }],
        ["tagihan", "/bills", "amount", { bill_name: "Listrik", due_date: leap }]
    ];

    for (const [name, path, field, fields] of cases) {
        await t.test(name + " - batas nominal POST dan PATCH", async () => {
            const body = { ...fields, [field]: 1000 };
            const record = await create(path, body);
            const detail = path + "/" + record.id;
            records.push({ path, detail, field, body });
            assert.equal(record[field], "1000.00");
            assert.equal(record.user_id, owner.user.id);
            const invalid = [0, 1, 999, "999.99", -1, "", null, "abc", "1000.123", "10000000000000"];
            for (const value of invalid) {
                const change = { [field]: value };
                const post = await request("POST", path, token, { ...fields, ...change }, 400);
                const edit = await request("PATCH", detail, token, change, 400);
                for (const failure of [post, edit]) {
                    assert.equal(failure.errors[0].field, field);
                    if ([0, 1, 999, "999.99"].includes(value)) {
                        assert.match(failure.message, /minimal Rp1\.000/);
                    }
                }
            }
            await request("POST", path, token, fields, 400);
            assert.equal((await get(detail))[field], "1000.00");
            for (const value of ["1000.01", "9999999999999.99", "1000.00"]) {
                assert.equal((await patch(detail, { [field]: value }))[field], value);
            }
            const higher = await create(path, {
                ...body, [field]: "1000.01", ...(path === "/budgets" && { month: 3 })
            });
            assert.equal(higher[field], "1000.01");
            await request("DELETE", path + "/" + higher.id, token);
        });
    }

    await t.test("Tanggal wajib, tahun kabisat, dan periode anggaran", async () => {
        for (const { path, detail, body } of records) {
            const field = Object.keys(body).find(key => key.endsWith("_date"));
            if (!field) continue;
            assert.equal((await get(detail))[field], leap);
            const invalid = ["2027-02-29", "2026-04-31", "0000-01-01", "31/12/2026"];
            if (field !== "target_date") invalid.push("", null);
            for (const value of invalid) {
                await request("POST", path, token, { ...body, [field]: value }, 400);
                await request("PATCH", detail, token, { [field]: value }, 400);
            }
            const date = "2028-02-01";
            assert.equal((await patch(detail, { [field]: date }))[field], date);
            assert.equal((await get(detail))[field], date);
        }
        const budget = records.find(r => r.path === "/budgets");
        for (const change of [{ month: 0 }, { month: 13 }, { year: 1899 }, { year: 10000 }, { category_id: income.id }]) {
            await request("POST", budget.path, token, { ...budget.body, ...change }, 400);
            await request("PATCH", budget.detail, token, change, 400);
        }
    });

    await t.test("Progres manual, tanggal opsional, dan pelunasan tanpa transaksi", async () => {
        const goal = records.find(r => r.path === "/savings-goals").detail;
        const bill = records.find(r => r.path === "/bills").detail;
        const before = await get("/transactions");
        assert.equal((await get(goal)).current_amount, "0.00");
        for (const empty of ["", null]) {
            await patch(goal, { target_date: leap });
            await patch(goal, { target_date: empty });
            assert.equal((await get(goal)).target_date, null);
        }
        for (const value of ["1.00", "999.99", "0.00"]) {
            assert.equal((await patch(goal, { current_amount: value })).current_amount, value);
        }
        for (const invalid of [-1, "0.001", "10000000000000", "", null]) {
            await request("PATCH", goal, token, { current_amount: invalid }, 400);
        }
        assert.equal((await patch(bill, { status: "lunas" })).status, "lunas");
        assert.deepEqual(await get("/transactions"), before);
        const dashboard = await get("/dashboard?month=2&year=2028");
        assert.equal(dashboard.summary.balance, "0.00");
        assert.equal(dashboard.budgets.remaining_budget, "0.00");
    });

    await t.test("Data lama tetap terbaca dan dapat diperbaiki manual", async () => {
        const { rows } = await pool.query(
            "INSERT INTO pg_temp.savings_goals (user_id, goal_name, target_amount) VALUES ($1, 'Lama', 999) RETURNING id",
            [owner.user.id]
        );
        const path = "/savings-goals/" + rows[0].id;
        assert.equal((await get(path)).target_amount, "999.00");
        assert.equal((await patch(path, { current_amount: 1 })).target_amount, "999.00");
        assert.equal((await patch(path, { target_amount: 1000 })).target_amount, "1000.00");
    });

    await t.test("Kategori pribadi wajib memiliki user_id dari sesi, bukan dari body", async () => {
        assert.equal(expense.user_id, owner.user.id);
        const path = "/categories/" + expense.id;
        for (const user_id of [null, second.user.id]) {
            await request("POST", "/categories", token, { name: "Transportasi", type: "expense", user_id }, 400);
            await request("PATCH", path, token, { user_id }, 400);
        }
        const result = await pool.query(
            "SELECT attnotnull FROM pg_attribute WHERE attrelid = 'pg_temp.categories'::regclass AND attname = 'user_id'"
        );
        assert.equal(result.rows[0].attnotnull, true);
    });

    await t.test("Nama kategori boleh sama antar akun, penggunaannya tetap terpisah", async () => {
        const foreign = await request("POST", "/categories", other, { name: expense.name, type: expense.type }, 201);
        assert.equal(foreign.user_id, second.user.id);
        assert.notEqual(foreign.id, expense.id);
        const matches = await get("/categories?q=Makan");
        assert.deepEqual(matches.map(category => category.id), [expense.id]);
        for (const { path, detail, body } of records.filter(record => record.body.category_id)) {
            const change = { category_id: foreign.id };
            await request("POST", path, token, { ...body, ...change }, 400);
            await request("PATCH", detail, token, change, 400);
        }
        await request("DELETE", "/categories/" + foreign.id, other);
    });

    await t.test("CRUDS dan isolasi data kelima modul", async () => {
        const category = { path: "/categories", detail: "/categories/" + expense.id, body: { name: "Belanja" } };
        assert.equal((await patch(category.detail, category.body)).name, "Belanja");
        for (const { path, detail, body } of [category, ...records]) {
            await request("GET", detail, null, undefined, 401);
            assert.deepEqual(await request("GET", path, other), []);
            await request("GET", detail, other, undefined, 404);
            await request("PATCH", detail, other, body, 404);
            await request("DELETE", detail, other, undefined, 404);
            assert.equal((await get(detail)).user_id, owner.user.id);
        }
        assert.equal((await get("/categories?q=Belanja")).length, 1);
        assert.equal((await get("/transactions?q=Belanja")).length, 1);
        assert.equal((await get("/bills?q=Listrik")).length, 1);
        assert.equal((await get("/savings-goals?q=Dana")).length, 1);
        assert.equal((await get("/budgets?q=Belanja&month=2&year=2028")).length, 1);
        for (const { detail } of records) await request("DELETE", detail, token);
        await request("DELETE", category.detail, token);
    });

    await t.test("Refresh, logout, dan penolakan token yang sudah dicabut", async () => {
        const refreshed = await request("POST", "/auth/refresh", null, { refresh_token: owner.refresh_token });
        const body = { refresh_token: refreshed.refresh_token };
        await request("GET", "/me", refreshed.access_token);
        await request("POST", "/auth/logout", refreshed.access_token, body);
        await request("GET", "/me", refreshed.access_token, undefined, 401);
        await request("POST", "/auth/refresh", null, body, 401);
    });
});
