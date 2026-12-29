CREATE EXTENSION IF NOT EXISTS pg_trgm;

CREATE TABLE "users" (
    "id" BIGSERIAL NOT NULL,
    "username" VARCHAR(50) NOT NULL,
    "display_name" VARCHAR(50) NOT NULL,
    "password_hash" VARCHAR(255) NOT NULL,
    "role" VARCHAR(10) NOT NULL,
    "status" VARCHAR(10) NOT NULL DEFAULT 'active',
    "last_login_at" TIMESTAMPTZ(6),
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "users_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "users_role_check" CHECK ("role" IN ('admin', 'user')),
    CONSTRAINT "users_status_check" CHECK ("status" IN ('active', 'disabled'))
);

CREATE TABLE "suppliers" (
    "id" BIGSERIAL NOT NULL,
    "supplier_code" VARCHAR(20) NOT NULL,
    "name" VARCHAR(200) NOT NULL,
    "short_name" VARCHAR(100),
    "credit_code" VARCHAR(18),
    "country" VARCHAR(50) NOT NULL DEFAULT '中国',
    "province" VARCHAR(50),
    "city" VARCHAR(50),
    "address" VARCHAR(300),
    "website" VARCHAR(300),
    "company_type" VARCHAR(100),
    "legal_representative" VARCHAR(50),
    "registered_capital" DECIMAL(18,2),
    "established_date" DATE,
    "business_scope" TEXT,
    "status" VARCHAR(20) NOT NULL DEFAULT 'active',
    "status_reason" VARCHAR(300),
    "risk_level" VARCHAR(10) NOT NULL DEFAULT 'low',
    "current_rating" SMALLINT NOT NULL DEFAULT 0,
    "last_rated_at" DATE,
    "owner_name" VARCHAR(50),
    "source" VARCHAR(50),
    "onboarding_date" DATE,
    "notes" TEXT,
    "version" INTEGER NOT NULL DEFAULT 1,
    "created_by" BIGINT,
    "updated_by" BIGINT,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "deleted_at" TIMESTAMPTZ(6),
    CONSTRAINT "suppliers_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "suppliers_status_check" CHECK ("status" IN ('active', 'suspended', 'inactive', 'blacklisted')),
    CONSTRAINT "suppliers_risk_check" CHECK ("risk_level" IN ('low', 'medium', 'high')),
    CONSTRAINT "suppliers_rating_check" CHECK ("current_rating" BETWEEN 0 AND 5)
);

CREATE TABLE "supplier_categories" (
    "id" BIGSERIAL NOT NULL,
    "parent_id" BIGINT,
    "code" VARCHAR(30) NOT NULL,
    "name" VARCHAR(100) NOT NULL,
    "sort_order" INTEGER NOT NULL DEFAULT 0,
    "is_active" BOOLEAN NOT NULL DEFAULT TRUE,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "supplier_categories_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "supplier_categories_parent_check" CHECK ("parent_id" IS NULL OR "parent_id" <> "id")
);

CREATE TABLE "supplier_category_rel" (
    "supplier_id" BIGINT NOT NULL,
    "category_id" BIGINT NOT NULL,
    "is_primary" BOOLEAN NOT NULL DEFAULT FALSE,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "supplier_category_rel_pkey" PRIMARY KEY ("supplier_id", "category_id")
);

CREATE TABLE "supplier_contacts" (
    "id" BIGSERIAL NOT NULL,
    "supplier_id" BIGINT NOT NULL,
    "name" VARCHAR(50) NOT NULL,
    "title" VARCHAR(50),
    "department" VARCHAR(50),
    "phone" VARCHAR(30),
    "email" VARCHAR(100),
    "wechat" VARCHAR(100),
    "is_primary" BOOLEAN NOT NULL DEFAULT FALSE,
    "is_active" BOOLEAN NOT NULL DEFAULT TRUE,
    "notes" TEXT,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "supplier_contacts_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "supplier_addresses" (
    "id" BIGSERIAL NOT NULL,
    "supplier_id" BIGINT NOT NULL,
    "address_type" VARCHAR(20) NOT NULL DEFAULT 'office',
    "country" VARCHAR(50) NOT NULL DEFAULT '中国',
    "province" VARCHAR(50),
    "city" VARCHAR(50),
    "district" VARCHAR(50),
    "detail" VARCHAR(300) NOT NULL,
    "postal_code" VARCHAR(20),
    "is_default" BOOLEAN NOT NULL DEFAULT FALSE,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "supplier_addresses_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "supplier_addresses_type_check" CHECK ("address_type" IN ('registered', 'office', 'factory', 'warehouse'))
);

CREATE TABLE "supplier_qualifications" (
    "id" BIGSERIAL NOT NULL,
    "supplier_id" BIGINT NOT NULL,
    "qualification_type" VARCHAR(20) NOT NULL DEFAULT 'primary',
    "name" VARCHAR(200) NOT NULL,
    "certificate_no" VARCHAR(100),
    "issuer" VARCHAR(200),
    "issued_at" DATE,
    "expires_at" DATE,
    "scope" VARCHAR(300),
    "verification_status" VARCHAR(20) NOT NULL DEFAULT 'pending',
    "notes" TEXT,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "supplier_qualifications_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "supplier_qualifications_type_check" CHECK ("qualification_type" IN ('primary', 'secondary', 'other')),
    CONSTRAINT "supplier_qualifications_status_check" CHECK ("verification_status" IN ('pending', 'verified', 'rejected')),
    CONSTRAINT "supplier_qualifications_date_check" CHECK ("expires_at" IS NULL OR "issued_at" IS NULL OR "expires_at" >= "issued_at")
);

CREATE TABLE "supplier_ratings" (
    "id" BIGSERIAL NOT NULL,
    "supplier_id" BIGINT NOT NULL,
    "rating" SMALLINT NOT NULL,
    "comment" TEXT NOT NULL,
    "rated_by" BIGINT NOT NULL,
    "rated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "supplier_ratings_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "supplier_ratings_rating_check" CHECK ("rating" BETWEEN 1 AND 5)
);

CREATE TABLE "files" (
    "id" BIGSERIAL NOT NULL,
    "supplier_id" BIGINT NOT NULL,
    "qualification_id" BIGINT,
    "file_type" VARCHAR(50) NOT NULL DEFAULT 'other',
    "storage_key" VARCHAR(500) NOT NULL,
    "original_name" VARCHAR(255) NOT NULL,
    "mime_type" VARCHAR(100) NOT NULL,
    "size_bytes" BIGINT NOT NULL,
    "sha256" CHAR(64),
    "uploaded_by" BIGINT,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "files_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "files_size_check" CHECK ("size_bytes" >= 0)
);

CREATE TABLE "audit_logs" (
    "id" BIGSERIAL NOT NULL,
    "actor_id" BIGINT,
    "action" VARCHAR(50) NOT NULL,
    "entity_type" VARCHAR(50) NOT NULL,
    "entity_id" BIGINT,
    "changes" JSONB,
    "request_source" VARCHAR(255),
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "audit_logs_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "users_username_key" ON "users"("username");
CREATE UNIQUE INDEX "suppliers_supplier_code_key" ON "suppliers"("supplier_code");
CREATE UNIQUE INDEX "suppliers_credit_code_key" ON "suppliers"("credit_code");
CREATE UNIQUE INDEX "supplier_categories_code_key" ON "supplier_categories"("code");
CREATE UNIQUE INDEX "ux_supplier_category_primary" ON "supplier_category_rel"("supplier_id") WHERE "is_primary" = TRUE;
CREATE UNIQUE INDEX "ux_supplier_contact_primary" ON "supplier_contacts"("supplier_id") WHERE "is_primary" = TRUE;
CREATE UNIQUE INDEX "ux_supplier_address_default" ON "supplier_addresses"("supplier_id") WHERE "is_default" = TRUE;

CREATE INDEX "suppliers_status_idx" ON "suppliers"("status");
CREATE INDEX "suppliers_current_rating_idx" ON "suppliers"("current_rating");
CREATE INDEX "suppliers_risk_level_idx" ON "suppliers"("risk_level");
CREATE INDEX "suppliers_owner_name_idx" ON "suppliers"("owner_name");
CREATE INDEX "suppliers_city_idx" ON "suppliers"("city");
CREATE INDEX "suppliers_deleted_at_idx" ON "suppliers"("deleted_at");
CREATE INDEX "suppliers_name_trgm_idx" ON "suppliers" USING GIN ("name" gin_trgm_ops);
CREATE INDEX "supplier_category_rel_category_idx" ON "supplier_category_rel"("category_id");
CREATE INDEX "supplier_contacts_supplier_idx" ON "supplier_contacts"("supplier_id");
CREATE INDEX "supplier_addresses_supplier_idx" ON "supplier_addresses"("supplier_id");
CREATE INDEX "supplier_qualifications_supplier_idx" ON "supplier_qualifications"("supplier_id");
CREATE INDEX "supplier_qualifications_expires_idx" ON "supplier_qualifications"("expires_at");
CREATE INDEX "supplier_qualifications_verification_idx" ON "supplier_qualifications"("verification_status");
CREATE INDEX "supplier_ratings_supplier_date_idx" ON "supplier_ratings"("supplier_id", "rated_at" DESC);
CREATE INDEX "files_supplier_idx" ON "files"("supplier_id");
CREATE INDEX "audit_logs_entity_date_idx" ON "audit_logs"("entity_type", "entity_id", "created_at" DESC);

ALTER TABLE "suppliers" ADD CONSTRAINT "suppliers_created_by_fkey" FOREIGN KEY ("created_by") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "suppliers" ADD CONSTRAINT "suppliers_updated_by_fkey" FOREIGN KEY ("updated_by") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "supplier_categories" ADD CONSTRAINT "supplier_categories_parent_id_fkey" FOREIGN KEY ("parent_id") REFERENCES "supplier_categories"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "supplier_category_rel" ADD CONSTRAINT "supplier_category_rel_supplier_id_fkey" FOREIGN KEY ("supplier_id") REFERENCES "suppliers"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "supplier_category_rel" ADD CONSTRAINT "supplier_category_rel_category_id_fkey" FOREIGN KEY ("category_id") REFERENCES "supplier_categories"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "supplier_contacts" ADD CONSTRAINT "supplier_contacts_supplier_id_fkey" FOREIGN KEY ("supplier_id") REFERENCES "suppliers"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "supplier_addresses" ADD CONSTRAINT "supplier_addresses_supplier_id_fkey" FOREIGN KEY ("supplier_id") REFERENCES "suppliers"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "supplier_qualifications" ADD CONSTRAINT "supplier_qualifications_supplier_id_fkey" FOREIGN KEY ("supplier_id") REFERENCES "suppliers"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "supplier_ratings" ADD CONSTRAINT "supplier_ratings_supplier_id_fkey" FOREIGN KEY ("supplier_id") REFERENCES "suppliers"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "supplier_ratings" ADD CONSTRAINT "supplier_ratings_rated_by_fkey" FOREIGN KEY ("rated_by") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "files" ADD CONSTRAINT "files_supplier_id_fkey" FOREIGN KEY ("supplier_id") REFERENCES "suppliers"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "files" ADD CONSTRAINT "files_qualification_id_fkey" FOREIGN KEY ("qualification_id") REFERENCES "supplier_qualifications"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "files" ADD CONSTRAINT "files_uploaded_by_fkey" FOREIGN KEY ("uploaded_by") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "audit_logs" ADD CONSTRAINT "audit_logs_actor_id_fkey" FOREIGN KEY ("actor_id") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_users_updated_at BEFORE UPDATE ON "users"
    FOR EACH ROW EXECUTE FUNCTION set_updated_at();
CREATE TRIGGER trg_suppliers_updated_at BEFORE UPDATE ON "suppliers"
    FOR EACH ROW EXECUTE FUNCTION set_updated_at();
CREATE TRIGGER trg_supplier_categories_updated_at BEFORE UPDATE ON "supplier_categories"
    FOR EACH ROW EXECUTE FUNCTION set_updated_at();
CREATE TRIGGER trg_supplier_contacts_updated_at BEFORE UPDATE ON "supplier_contacts"
    FOR EACH ROW EXECUTE FUNCTION set_updated_at();
CREATE TRIGGER trg_supplier_addresses_updated_at BEFORE UPDATE ON "supplier_addresses"
    FOR EACH ROW EXECUTE FUNCTION set_updated_at();
CREATE TRIGGER trg_supplier_qualifications_updated_at BEFORE UPDATE ON "supplier_qualifications"
    FOR EACH ROW EXECUTE FUNCTION set_updated_at();
