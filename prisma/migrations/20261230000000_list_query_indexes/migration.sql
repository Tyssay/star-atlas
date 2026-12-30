-- CreateIndex
CREATE INDEX "audit_logs_entity_type_created_at_idx" ON "audit_logs"("entity_type", "created_at" DESC);

-- CreateIndex
CREATE INDEX "audit_logs_actor_id_created_at_idx" ON "audit_logs"("actor_id", "created_at" DESC);

-- CreateIndex
CREATE INDEX "audit_logs_action_created_at_idx" ON "audit_logs"("action", "created_at" DESC);

-- CreateIndex
CREATE INDEX "audit_logs_created_at_id_idx" ON "audit_logs"("created_at" DESC, "id" DESC);

-- CreateIndex
CREATE INDEX "supplier_category_rel_supplier_id_is_primary_created_at_idx" ON "supplier_category_rel"("supplier_id", "is_primary", "created_at");

-- CreateIndex
CREATE INDEX "supplier_contacts_supplier_id_is_primary_created_at_idx" ON "supplier_contacts"("supplier_id", "is_primary", "created_at");

-- CreateIndex
CREATE INDEX "supplier_qualifications_supplier_id_expires_at_idx" ON "supplier_qualifications"("supplier_id", "expires_at");

-- CreateIndex
CREATE INDEX "suppliers_deleted_at_updated_at_id_idx" ON "suppliers"("deleted_at", "updated_at" DESC, "id");
