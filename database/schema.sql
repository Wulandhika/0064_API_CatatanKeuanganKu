
BEGIN;

-- ============================================
-- DATABASE CATATANKEUANGANKU
-- PostgreSQL
-- ============================================


-- ============================================
-- 1. TABEL USERS
-- ============================================

CREATE TABLE users (
    id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,

    name VARCHAR(100) NOT NULL,
    email VARCHAR(254) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,

    refresh_sessions JSONB NOT NULL DEFAULT '{}',

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT chk_users_name
        CHECK (BTRIM(name) <> ''),

    CONSTRAINT chk_users_email
        CHECK (
            email = LOWER(BTRIM(email))
            AND email <> ''
        ),

    CONSTRAINT chk_refresh_sessions
        CHECK (JSONB_TYPEOF(refresh_sessions) = 'object')
);


-- ============================================
-- 2. TABEL CATEGORIES
-- ============================================

CREATE TABLE categories (
    id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,

    user_id INTEGER NOT NULL,
    name VARCHAR(100) NOT NULL,
    type VARCHAR(10) NOT NULL,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT fk_categories_user
        FOREIGN KEY (user_id)
        REFERENCES users(id)
        ON DELETE CASCADE,

    CONSTRAINT chk_categories_name
        CHECK (BTRIM(name) <> ''),

    CONSTRAINT chk_categories_type
        CHECK (type IN ('income', 'expense')),

    CONSTRAINT uq_categories_owner_type
        UNIQUE (user_id, id, type)
);

CREATE UNIQUE INDEX uq_categories_name_type
ON categories (
    user_id,
    LOWER(BTRIM(name)),
    type
);


-- ============================================
-- 3. TABEL TRANSACTIONS
-- ============================================

CREATE TABLE transactions (
    id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,

    user_id INTEGER NOT NULL,
    category_id INTEGER NOT NULL,

    type VARCHAR(10) NOT NULL,
    amount NUMERIC(15, 2) NOT NULL,
    date DATE NOT NULL,
    description VARCHAR(500),

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT fk_transactions_user
        FOREIGN KEY (user_id)
        REFERENCES users(id)
        ON DELETE CASCADE,

    CONSTRAINT fk_transactions_category
        FOREIGN KEY (user_id, category_id, type)
        REFERENCES categories(user_id, id, type)
        ON DELETE RESTRICT
        ON UPDATE RESTRICT,

    CONSTRAINT chk_transactions_type
        CHECK (type IN ('income', 'expense')),

    CONSTRAINT chk_transactions_amount
        CHECK (
            amount > 0
            AND amount <= 9999999999999.99
        )
);

CREATE INDEX idx_transactions_user_date
ON transactions (user_id, date);

CREATE INDEX idx_transactions_category
ON transactions (user_id, category_id);


-- ============================================
-- 4. TABEL SAVINGS_GOALS
-- ============================================

CREATE TABLE savings_goals (
    id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,

    user_id INTEGER NOT NULL,
    name VARCHAR(100) NOT NULL,

    target_amount NUMERIC(15, 2) NOT NULL,
    saved_amount NUMERIC(15, 2) NOT NULL DEFAULT 0,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT fk_savings_goals_user
        FOREIGN KEY (user_id)
        REFERENCES users(id)
        ON DELETE CASCADE,

    CONSTRAINT chk_savings_goals_name
        CHECK (BTRIM(name) <> ''),

    CONSTRAINT chk_savings_target
        CHECK (
            target_amount > 0
            AND target_amount <= 9999999999999.99
        ),

    CONSTRAINT chk_savings_amount
        CHECK (
            saved_amount >= 0
            AND saved_amount <= 9999999999999.99
        )
);

CREATE INDEX idx_savings_goals_user
ON savings_goals (user_id);


-- ============================================
-- 5. TABEL BUDGETS
-- ============================================

CREATE TABLE budgets (
    id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,

    user_id INTEGER NOT NULL,
    category_id INTEGER NOT NULL,

    category_type VARCHAR(10) NOT NULL DEFAULT 'expense',

    limit_amount NUMERIC(15, 2) NOT NULL,
    month SMALLINT NOT NULL,
    year SMALLINT NOT NULL,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT fk_budgets_user
        FOREIGN KEY (user_id)
        REFERENCES users(id)
        ON DELETE CASCADE,

    CONSTRAINT fk_budgets_category
        FOREIGN KEY (user_id, category_id, category_type)
        REFERENCES categories(user_id, id, type)
        ON DELETE RESTRICT
        ON UPDATE RESTRICT,

    CONSTRAINT chk_budgets_category_type
        CHECK (category_type = 'expense'),

    CONSTRAINT chk_budgets_limit
        CHECK (
            limit_amount > 0
            AND limit_amount <= 9999999999999.99
        ),

    CONSTRAINT chk_budgets_month
        CHECK (month BETWEEN 1 AND 12),

    CONSTRAINT chk_budgets_year
        CHECK (year BETWEEN 1900 AND 9999),

    CONSTRAINT uq_budgets_period
        UNIQUE (user_id, category_id, month, year)
);

CREATE INDEX idx_budgets_user_period
ON budgets (user_id, year, month);


-- ============================================
-- 6. TABEL BILLS
-- ============================================

CREATE TABLE bills (
    id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,

    user_id INTEGER NOT NULL,
    name VARCHAR(100) NOT NULL,

    amount NUMERIC(15, 2) NOT NULL,
    due_date DATE NOT NULL,

    status VARCHAR(15) NOT NULL DEFAULT 'belum_lunas',

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT fk_bills_user
        FOREIGN KEY (user_id)
        REFERENCES users(id)
        ON DELETE CASCADE,

    CONSTRAINT chk_bills_name
        CHECK (BTRIM(name) <> ''),

    CONSTRAINT chk_bills_amount
        CHECK (
            amount > 0
            AND amount <= 9999999999999.99
        ),

    CONSTRAINT chk_bills_status
        CHECK (status IN ('belum_lunas', 'lunas'))
);

CREATE INDEX idx_bills_user_due_date
ON bills (user_id, due_date);


-- ============================================
-- OTOMATIS MEMPERBARUI UPDATED_AT
-- ============================================

CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;


CREATE TRIGGER trg_users_updated_at
BEFORE UPDATE ON users
FOR EACH ROW
EXECUTE FUNCTION set_updated_at();

CREATE TRIGGER trg_categories_updated_at
BEFORE UPDATE ON categories
FOR EACH ROW
EXECUTE FUNCTION set_updated_at();

CREATE TRIGGER trg_transactions_updated_at
BEFORE UPDATE ON transactions
FOR EACH ROW
EXECUTE FUNCTION set_updated_at();

CREATE TRIGGER trg_savings_goals_updated_at
BEFORE UPDATE ON savings_goals
FOR EACH ROW
EXECUTE FUNCTION set_updated_at();

CREATE TRIGGER trg_budgets_updated_at
BEFORE UPDATE ON budgets
FOR EACH ROW
EXECUTE FUNCTION set_updated_at();

CREATE TRIGGER trg_bills_updated_at
BEFORE UPDATE ON bills
FOR EACH ROW
EXECUTE FUNCTION set_updated_at();

COMMIT;
