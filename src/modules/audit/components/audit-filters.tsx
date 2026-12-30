"use client";

import { useRef } from "react";
import { SelectField } from "@/shared/components/form-controls";
import { ListFilter } from "@/shared/components/list-filter";
import { ListToolbar } from "@/shared/components/list-toolbar";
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
    <form
      key={JSON.stringify(values)}
      ref={formRef}
      action="/audit"
      method="get"
      className="mb-3 shrink-0"
    >
      <input type="hidden" name="sortBy" value={sortBy} />
      <input type="hidden" name="sortOrder" value={sortOrder} />
      <input type="hidden" name="pageSize" value={pageSize} />

      <ListToolbar
        actions={
          <>
            <RefreshButton />
            <ListFilter
              activeCount={advancedCount}
              clearHref="/audit"
              panelClassName="w-[min(28rem,calc(100vw-2rem))]"
            >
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
            </ListFilter>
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
    </form>
  );
}
