"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { RotateCcw, SlidersHorizontal } from "lucide-react";
import { SelectField } from "@/shared/components/form-controls";
import { ListToolbar, ListToolbarPanel } from "@/shared/components/list-toolbar";
import { RefreshButton } from "@/shared/components/refresh-button";
import { Select } from "@/shared/components/select";
import {
  AUDIT_ACTION_OPTIONS,
  AUDIT_ENTITY_TYPES
} from "@/modules/audit/audit-options";

export interface AuditFilterValues {
  entityType: string;
  action: string;
  actorId: string;
}

export function AuditFilters({
  values,
  users,
  sortBy,
  sortOrder,
  pageSize
}: {
  values: AuditFilterValues;
  users: { id: string; displayName: string; username: string }[];
  sortBy: string;
  sortOrder: string;
  pageSize: number;
}) {
  const formRef = useRef<HTMLFormElement>(null);
  const [open, setOpen] = useState(false);
  const advancedCount = values.actorId ? 1 : 0;
  const actionOptions = [
    ...AUDIT_ACTION_OPTIONS.map(([value, label]) => ({ value, label })),
    ...(values.action && !AUDIT_ACTION_OPTIONS.some(([value]) => value === values.action)
      ? [{ value: values.action, label: values.action }]
      : [])
  ];

  function submitAfterChange() {
    window.requestAnimationFrame(() => formRef.current?.requestSubmit());
  }

  return (
    <form ref={formRef} action="/audit" method="get" className="mb-3 shrink-0">
      <input type="hidden" name="sortBy" value={sortBy} />
      <input type="hidden" name="sortOrder" value={sortOrder} />
      <input type="hidden" name="pageSize" value={pageSize} />

      <ListToolbar
        actions={
          <>
            <Link className="btn-quiet btn-xs" href="/audit" prefetch={false}>
              <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.8} aria-hidden="true" />
              重置
            </Link>
            <button
              type="button"
              className="btn-secondary btn-xs"
              aria-expanded={open}
              aria-controls="audit-advanced-filters"
              onClick={() => setOpen((value) => !value)}
            >
              <SlidersHorizontal className="h-3.5 w-3.5" strokeWidth={1.8} aria-hidden="true" />
              筛选
              {advancedCount > 0 ? (
                <span className="inline-flex min-w-4 items-center justify-center rounded bg-brand-600 px-1 text-[10px] font-semibold leading-4 text-white">
                  {advancedCount}
                </span>
              ) : null}
            </button>
            <RefreshButton />
          </>
        }
      >
        <div className="flex items-center gap-1.5">
          <span className="text-xs text-slate-500">对象</span>
          <Select
            size="sm"
            className="w-[116px] sm:w-[132px]"
            aria-label="对象类型"
            name="entityType"
            defaultValue={values.entityType}
            options={AUDIT_ENTITY_TYPES.map(([value, label]) => ({ value, label }))}
            onChange={submitAfterChange}
          />
        </div>
        <div className="flex min-w-0 items-center gap-1.5">
          <span className="shrink-0 text-xs text-slate-500">动作</span>
          <Select
            size="sm"
            className="w-[132px] sm:w-[168px]"
            aria-label="动作"
            name="action"
            defaultValue={values.action}
            options={actionOptions}
            onChange={submitAfterChange}
          />
        </div>
      </ListToolbar>

      <div id="audit-advanced-filters" hidden={!open}>
        <ListToolbarPanel>
          <div className="flex flex-wrap items-end gap-3">
            <SelectField
              label="操作人"
              className="w-full sm:w-64"
              name="actorId"
              defaultValue={values.actorId}
              options={[
                { value: "", label: "全部操作人" },
                ...users.map((user) => ({
                  value: user.id,
                  label: `${user.displayName}（${user.username}）`
                }))
              ]}
            />
            <button type="submit" className="btn-primary btn-xs">
              应用筛选
            </button>
          </div>
        </ListToolbarPanel>
      </div>
    </form>
  );
}
