BEGIN;

-- ============================================
-- DATABASE CATATANKEUANGANKU
-- PostgreSQL
-- Mengacu pada SRS FIX Bab 6.2 - 6.8
-- ============================================


-- ============================================
-- 1. TABEL USERS
-- ============================================

CREATE TABLE users (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,

    name VARCHAR(100) NOT NULL,
    email VARCHAR(120) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,

    refresh_token_hash CHAR(64),
    refresh_expires_at TIMESTAMPTZ,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT chk_users_name
        CHECK (BTRIM(name) <> ''),

    CONSTRAINT chk_users_email
        CHECK (
            email = LOWER(BTRIM(email))
            AND email <> ''
        ),

    CONSTRAINT chk_users_refresh_token
        CHECK (
            (
                refresh_token_hash IS NULL
                AND refresh_expires_at IS NULL
            )
            OR
            (
                refresh_token_hash IS NOT NULL
                AND refresh_expires_at IS NOT NULL
                AND refresh_token_hash ~ '^[0-9a-f]{64}$'
            )
        )
);


-- ============================================
-- 2. TABEL CATEGORIES
-- ============================================

CREATE TABLE categories (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,

    user_id BIGINT NOT NULL,
    name VARCHAR(80) NOT NULL,
    type VARCHAR(7) NOT NULL,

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

    CONSTRAINT uq_categories_owner
        UNIQUE (user_id, id)
);

-- Mencegah kategori duplikat pada akun yang sama.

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
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,

    user_id BIGINT NOT NULL,
    category_id BIGINT NOT NULL,

    amount NUMERIC(15, 2) NOT NULL,
    description VARCHAR(255),
    transaction_date DATE NOT NULL,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT fk_transactions_user
        FOREIGN KEY (user_id)
        REFERENCES users(id)
        ON DELETE CASCADE,

    CONSTRAINT fk_transactions_category
        FOREIGN KEY (user_id, category_id)
        REFERENCES categories(user_id, id)
        ON DELETE RESTRICT
        ON UPDATE RESTRICT,

    CONSTRAINT chk_transactions_amount
        CHECK (
            amount > 0
            AND amount <= 9999999999999.99
        )
);

CREATE INDEX idx_transactions_user_date
ON transactions (user_id, transaction_date);

CREATE INDEX idx_transactions_category
ON transactions (user_id, category_id);


-- ============================================
-- 4. TABEL SAVINGS_GOALS
-- ============================================

CREATE TABLE savings_goals (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,

    user_id BIGINT NOT NULL,
    goal_name VARCHAR(100) NOT NULL,

    target_amount NUMERIC(15, 2) NOT NULL,
    current_amount NUMERIC(15, 2) NOT NULL DEFAULT 0,
    target_date DATE,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT fk_savings_goals_user
        FOREIGN KEY (user_id)
        REFERENCES users(id)
        ON DELETE CASCADE,

    CONSTRAINT chk_savings_goals_name
        CHECK (BTRIM(goal_name) <> ''),

    CONSTRAINT chk_savings_target
        CHECK (
            target_amount > 0
            AND target_amount <= 9999999999999.99
        ),

    CONSTRAINT chk_savings_amount
        CHECK (
            current_amount >= 0
            AND current_amount <= 9999999999999.99
        )
);

CREATE INDEX idx_savings_goals_user
ON savings_goals (user_id);


-- ============================================
-- 5. TABEL BUDGETS
-- ============================================

CREATE TABLE budgets (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,

    user_id BIGINT NOT NULL,
    category_id BIGINT NOT NULL,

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
        FOREIGN KEY (user_id, category_id)
        REFERENCES categories(user_id, id)
        ON DELETE RESTRICT
        ON UPDATE RESTRICT,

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
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,

    user_id BIGINT NOT NULL,
    bill_name VARCHAR(120) NOT NULL,

    amount NUMERIC(15, 2) NOT NULL,
    due_date DATE NOT NULL,

    status VARCHAR(11) NOT NULL DEFAULT 'belum_lunas',
    notes VARCHAR(255),

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT fk_bills_user
        FOREIGN KEY (user_id)
        REFERENCES users(id)
        ON DELETE CASCADE,

    CONSTRAINT chk_bills_name
        CHECK (BTRIM(bill_name) <> ''),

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
-- VALIDASI KATEGORI ANGGARAN
-- Anggaran hanya menggunakan kategori expense
-- ============================================

CREATE OR REPLACE FUNCTION validate_budget_category()
RETURNS TRIGGER AS $$
DECLARE
    selected_type VARCHAR(7);
BEGIN

    SELECT type
    INTO selected_type
    FROM categories
    WHERE id = NEW.category_id
      AND user_id = NEW.user_id
    FOR SHARE;

    IF NOT FOUND THEN

        RAISE EXCEPTION
            'Kategori tidak ditemukan atau bukan milik pengguna.'
            USING ERRCODE = '23503';

    END IF;

    IF selected_type <> 'expense' THEN

        RAISE EXCEPTION
            'Anggaran hanya dapat menggunakan kategori pengeluaran.'
            USING ERRCODE = '23514';

    END IF;

    RETURN NEW;

END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_validate_budget_category
BEFORE INSERT OR UPDATE OF user_id, category_id
ON budgets
FOR EACH ROW
EXECUTE FUNCTION validate_budget_category();


-- ============================================
-- PERLINDUNGAN TIPE KATEGORI
-- Menjaga konsistensi transaksi dan anggaran
-- ============================================

CREATE OR REPLACE FUNCTION protect_category_type()
RETURNS TRIGGER AS $$
BEGIN

    IF NEW.type IS DISTINCT FROM OLD.type THEN

        IF EXISTS (
            SELECT 1
            FROM transactions
            WHERE category_id = OLD.id
              AND user_id = OLD.user_id
        )
        OR EXISTS (
            SELECT 1
            FROM budgets
            WHERE category_id = OLD.id
              AND user_id = OLD.user_id
        ) THEN

            RAISE EXCEPTION
                'Tipe kategori tidak dapat diubah karena masih digunakan oleh transaksi atau anggaran.'
                USING ERRCODE = '23514';

        END IF;

    END IF;

    RETURN NEW;

END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_protect_category_type
BEFORE UPDATE OF type
ON categories
FOR EACH ROW
EXECUTE FUNCTION protect_category_type();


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
