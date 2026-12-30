-- 星谱 StarAtlas 供应商名录管理系统
-- PostgreSQL 16+
-- 设计原则：管理员维护数据，普通用户只读；评级保留历史；所有写操作可审计。

BEGIN;

CREATE EXTENSION IF NOT EXISTS pg_trgm;

CREATE TABLE IF NOT EXISTS users (
    id BIGSERIAL PRIMARY KEY,
    username VARCHAR(50) NOT NULL UNIQUE,
    display_name VARCHAR(50) NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role VARCHAR(10) NOT NULL CHECK (role IN ('admin', 'user')),
    status VARCHAR(10) NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'disabled')),
    last_login_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS suppliers (
    id BIGSERIAL PRIMARY KEY,
    supplier_code VARCHAR(20) NOT NULL UNIQUE,
    name VARCHAR(200) NOT NULL,
    short_name VARCHAR(100),
    credit_code VARCHAR(18) UNIQUE,
    country VARCHAR(50) NOT NULL DEFAULT '中国',
    province VARCHAR(50),
    city VARCHAR(50),
    address VARCHAR(300),
    website VARCHAR(300),
    company_type VARCHAR(100),
    legal_representative VARCHAR(50),
    registered_capital NUMERIC(18, 2),
    established_date DATE,
    business_scope TEXT,
    status VARCHAR(20) NOT NULL DEFAULT 'active'
        CHECK (status IN ('active', 'suspended', 'inactive', 'blacklisted')),
    status_reason VARCHAR(300),
    risk_level VARCHAR(10) NOT NULL DEFAULT 'low'
        CHECK (risk_level IN ('low', 'medium', 'high')),
    current_rating SMALLINT NOT NULL DEFAULT 0
        CHECK (current_rating BETWEEN 0 AND 5),
    last_rated_at DATE,
    owner_name VARCHAR(50),
    source VARCHAR(50),
    onboarding_date DATE,
    notes TEXT,
    version INTEGER NOT NULL DEFAULT 1,
    created_by BIGINT REFERENCES users(id) ON DELETE SET NULL,
    updated_by BIGINT REFERENCES users(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    deleted_at TIMESTAMPTZ
);

CREATE TABLE IF NOT EXISTS supplier_categories (
    id BIGSERIAL PRIMARY KEY,
    parent_id BIGINT REFERENCES supplier_categories(id) ON DELETE RESTRICT,
    code VARCHAR(30) NOT NULL UNIQUE,
    name VARCHAR(100) NOT NULL,
    sort_order INTEGER NOT NULL DEFAULT 0,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CHECK (parent_id IS NULL OR parent_id <> id)
);

CREATE TABLE IF NOT EXISTS supplier_category_rel (
    supplier_id BIGINT NOT NULL REFERENCES suppliers(id) ON DELETE CASCADE,
    category_id BIGINT NOT NULL REFERENCES supplier_categories(id) ON DELETE RESTRICT,
    is_primary BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    PRIMARY KEY (supplier_id, category_id)
);

CREATE UNIQUE INDEX IF NOT EXISTS ux_supplier_category_primary
    ON supplier_category_rel (supplier_id)
    WHERE is_primary = TRUE;

CREATE TABLE IF NOT EXISTS supplier_contacts (
    id BIGSERIAL PRIMARY KEY,
    supplier_id BIGINT NOT NULL REFERENCES suppliers(id) ON DELETE CASCADE,
    name VARCHAR(50) NOT NULL,
    title VARCHAR(50),
    department VARCHAR(50),
    phone VARCHAR(30),
    email VARCHAR(100),
    wechat VARCHAR(100),
    is_primary BOOLEAN NOT NULL DEFAULT FALSE,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    notes TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE UNIQUE INDEX IF NOT EXISTS ux_supplier_contact_primary
    ON supplier_contacts (supplier_id)
    WHERE is_primary = TRUE;

CREATE TABLE IF NOT EXISTS supplier_addresses (
    id BIGSERIAL PRIMARY KEY,
    supplier_id BIGINT NOT NULL REFERENCES suppliers(id) ON DELETE CASCADE,
    address_type VARCHAR(20) NOT NULL DEFAULT 'office'
        CHECK (address_type IN ('registered', 'office', 'factory', 'warehouse')),
    country VARCHAR(50) NOT NULL DEFAULT '中国',
    province VARCHAR(50),
    city VARCHAR(50),
    district VARCHAR(50),
    detail VARCHAR(300) NOT NULL,
    postal_code VARCHAR(20),
    is_default BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE UNIQUE INDEX IF NOT EXISTS ux_supplier_address_default
    ON supplier_addresses (supplier_id)
    WHERE is_default = TRUE;

CREATE TABLE IF NOT EXISTS supplier_qualifications (
    id BIGSERIAL PRIMARY KEY,
    supplier_id BIGINT NOT NULL REFERENCES suppliers(id) ON DELETE CASCADE,
    qualification_type VARCHAR(20) NOT NULL DEFAULT 'primary'
        CHECK (qualification_type IN ('primary', 'secondary', 'other')),
    name VARCHAR(200) NOT NULL,
    certificate_no VARCHAR(100),
    issuer VARCHAR(200),
    issued_at DATE,
    expires_at DATE,
    scope VARCHAR(300),
    verification_status VARCHAR(20) NOT NULL DEFAULT 'pending'
        CHECK (verification_status IN ('pending', 'verified', 'rejected')),
    notes TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CHECK (expires_at IS NULL OR issued_at IS NULL OR expires_at >= issued_at)
);

CREATE TABLE IF NOT EXISTS supplier_ratings (
    id BIGSERIAL PRIMARY KEY,
    supplier_id BIGINT NOT NULL REFERENCES suppliers(id) ON DELETE CASCADE,
    rating SMALLINT NOT NULL CHECK (rating BETWEEN 1 AND 5),
    comment TEXT NOT NULL,
    rated_by BIGINT NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
    rated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS files (
    id BIGSERIAL PRIMARY KEY,
    supplier_id BIGINT NOT NULL REFERENCES suppliers(id) ON DELETE CASCADE,
    qualification_id BIGINT REFERENCES supplier_qualifications(id) ON DELETE SET NULL,
    file_type VARCHAR(50) NOT NULL DEFAULT 'other',
    storage_key VARCHAR(500) NOT NULL,
    original_name VARCHAR(255) NOT NULL,
    mime_type VARCHAR(100) NOT NULL,
    size_bytes BIGINT NOT NULL CHECK (size_bytes >= 0),
    sha256 CHAR(64),
    uploaded_by BIGINT REFERENCES users(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS audit_logs (
    id BIGSERIAL PRIMARY KEY,
    actor_id BIGINT REFERENCES users(id) ON DELETE SET NULL,
    action VARCHAR(50) NOT NULL,
    entity_type VARCHAR(50) NOT NULL,
    entity_id BIGINT,
    changes JSONB,
    request_source VARCHAR(255),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS ix_suppliers_status ON suppliers (status);
CREATE INDEX IF NOT EXISTS ix_suppliers_rating ON suppliers (current_rating);
CREATE INDEX IF NOT EXISTS ix_suppliers_risk ON suppliers (risk_level);
CREATE INDEX IF NOT EXISTS ix_suppliers_owner ON suppliers (owner_name);
CREATE INDEX IF NOT EXISTS ix_suppliers_city ON suppliers (city);
CREATE INDEX IF NOT EXISTS ix_suppliers_name ON suppliers USING GIN (name gin_trgm_ops);
CREATE INDEX IF NOT EXISTS ix_suppliers_deleted_at ON suppliers (deleted_at);

CREATE INDEX IF NOT EXISTS ix_category_rel_category ON supplier_category_rel (category_id);
CREATE INDEX IF NOT EXISTS ix_contacts_supplier ON supplier_contacts (supplier_id);
CREATE INDEX IF NOT EXISTS ix_addresses_supplier ON supplier_addresses (supplier_id);
CREATE INDEX IF NOT EXISTS ix_qualifications_supplier ON supplier_qualifications (supplier_id);
CREATE INDEX IF NOT EXISTS ix_qualifications_expires_at ON supplier_qualifications (expires_at);
CREATE INDEX IF NOT EXISTS ix_qualifications_verification ON supplier_qualifications (verification_status);
CREATE INDEX IF NOT EXISTS ix_ratings_supplier_date ON supplier_ratings (supplier_id, rated_at DESC);
CREATE INDEX IF NOT EXISTS ix_files_supplier ON files (supplier_id);
CREATE INDEX IF NOT EXISTS ix_audit_entity_date ON audit_logs (entity_type, entity_id, created_at DESC);

CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DO $$
DECLARE
    table_name TEXT;
BEGIN
    FOREACH table_name IN ARRAY ARRAY[
        'users', 'suppliers', 'supplier_categories', 'supplier_contacts',
        'supplier_addresses', 'supplier_qualifications'
    ]
    LOOP
        EXECUTE format(
            'DROP TRIGGER IF EXISTS trg_%s_updated_at ON %I',
            table_name,
            table_name
        );
        EXECUTE format(
            'CREATE TRIGGER trg_%s_updated_at BEFORE UPDATE ON %I
             FOR EACH ROW EXECUTE FUNCTION set_updated_at()',
            table_name,
            table_name
        );
    END LOOP;
END;
$$;

COMMIT;
