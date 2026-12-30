"use client";

import type { ReactNode } from "react";
import {
  Check,
  Monitor,
  Moon,
  Palette,
  RotateCcw,
  Rows3,
  Rows4,
  Sun,
  SunMoon
} from "lucide-react";
import { useAppearance } from "@/shared/components/appearance-provider";
import { DataTable, type DataTableColumn } from "@/shared/components/data-table";
import { Badge, PageHeader, StarRating } from "@/shared/components/ui";
import {
  isDefaultAppearance,
  type AccentColor,
  type InterfaceDensity,
  type ThemeMode
} from "@/shared/lib/appearance";

const themeOptions: Array<{ value: ThemeMode; label: string; icon: ReactNode }> = [
  { value: "system", label: "跟随系统", icon: <Monitor className="h-3.5 w-3.5" aria-hidden="true" /> },
  { value: "light", label: "浅色", icon: <Sun className="h-3.5 w-3.5" aria-hidden="true" /> },
  { value: "dark", label: "深色", icon: <Moon className="h-3.5 w-3.5" aria-hidden="true" /> }
];

const accentOptions: Array<{
  value: AccentColor;
  label: string;
  description: string;
  swatch: string;
}> = [
  { value: "blue", label: "星蓝", description: "清晰、稳定", swatch: "bg-blue-600" },
  { value: "teal", label: "松石", description: "冷静、克制", swatch: "bg-teal-700" },
  { value: "violet", label: "暮紫", description: "鲜明、聚焦", swatch: "bg-violet-600" },
  {
    value: "orange",
    label: "暖橙",
    description: "暖橙主色配纸感中性色",
    swatch: "bg-[#d97757]"
  }
];

const densityOptions: Array<{
  value: InterfaceDensity;
  label: string;
  icon: ReactNode;
}> = [
  {
    value: "comfortable",
    label: "舒适",
    icon: <Rows3 className="h-3.5 w-3.5" aria-hidden="true" />
  },
  {
    value: "compact",
    label: "紧凑",
    icon: <Rows4 className="h-3.5 w-3.5" aria-hidden="true" />
  }
];

type PreviewSupplier = {
  code: string;
  name: string;
  status: "active" | "suspended" | "inactive";
  rating: number;
};

const previewSuppliers: PreviewSupplier[] = [
  { code: "SUP-000001", name: "上海澄岳金属材料有限公司", status: "active", rating: 5 },
  { code: "SUP-000002", name: "华东精密部件有限公司", status: "active", rating: 4 },
  { code: "SUP-000003", name: "苏州远川工业科技有限公司", status: "suspended", rating: 3 }
];

const previewStatusLabels: Record<PreviewSupplier["status"], string> = {
  active: "正常合作",
  suspended: "暂停合作",
  inactive: "已停用"
};

function SettingRow({
  title,
  description,
  control
}: {
  title: string;
  description: string;
  control: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-3 border-t border-slate-100 px-5 py-4 first:border-t-0 md:flex-row md:items-center md:justify-between md:gap-6">
      <div className="min-w-0">
        <h3 className="text-[13px] font-semibold text-slate-800">{title}</h3>
        <p className="mt-0.5 max-w-xl text-xs leading-5 text-slate-500">{description}</p>
      </div>
      <div className="flex shrink-0 flex-wrap items-center gap-1.5 md:justify-end">{control}</div>
    </div>
  );
}

function SegmentButton({
  active,
  children,
  disabled,
  onClick
}: {
  active: boolean;
  children: ReactNode;
  disabled: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      aria-pressed={active}
      disabled={disabled}
      onClick={onClick}
      className={`inline-flex min-h-8 items-center justify-center gap-1.5 rounded-[5px] px-2.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-1 disabled:cursor-wait disabled:opacity-60 ${
        active
          ? "bg-white text-brand-700 shadow-xs ring-1 ring-slate-200 dark:text-brand-300"
          : "text-slate-500 hover:bg-white/70 hover:text-slate-800"
      }`}
    >
      {children}
    </button>
  );
}

export function AppearanceSettings() {
  const { preferences, resolvedTheme, hydrated, setPreference, resetAppearance } = useAppearance();

  const previewColumns: DataTableColumn<PreviewSupplier>[] = [
    {
      key: "supplier",
      header: "供应商",
      cell: (supplier) => (
        <>
          <div className="font-medium text-slate-800">{supplier.name}</div>
          <div className="mt-0.5 text-[11px] text-slate-400">{supplier.code}</div>
        </>
      )
    },
    {
      key: "status",
      header: "状态",
      cell: (supplier) => (
        <Badge tone={supplier.status}>{previewStatusLabels[supplier.status]}</Badge>
      )
    },
    {
      key: "rating",
      header: "评级",
      cell: (supplier) => <StarRating rating={supplier.rating} compact />
    }
  ];

  return (
    <div className="min-w-0">
      <PageHeader
        title="系统设置"
        description="调整界面主题、配色风格与信息密度。偏好仅保存在当前浏览器，不会修改其他账号或设备。"
        actions={
          <button
            type="button"
            className="btn-secondary btn-xs"
            disabled={!hydrated || isDefaultAppearance(preferences)}
            onClick={resetAppearance}
          >
            <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.8} aria-hidden="true" />
            恢复默认外观
          </button>
        }
      />

      <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,1fr)_380px]">
        <section className="panel overflow-hidden">
          <div className="panel-header">
            <div className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-md border border-slate-200 bg-slate-50 text-slate-500">
                <Palette className="h-4 w-4" strokeWidth={1.8} aria-hidden="true" />
              </span>
              <div>
                <h2 className="section-title">界面外观</h2>
                <p className="mt-0.5 text-xs text-slate-500">所有调整即时生效并自动保存</p>
              </div>
            </div>
            <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-emerald-700">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" aria-hidden="true" />
              自动保存
            </span>
          </div>

          <SettingRow
            title="主题模式"
            description="选择固定明暗外观，或让系统随操作系统自动切换。"
            control={
              <div
                className="inline-flex flex-wrap rounded-md border border-slate-200 bg-slate-50 p-0.5"
                role="group"
                aria-label="主题模式"
              >
                {themeOptions.map((option) => (
                  <SegmentButton
                    key={option.value}
                    active={preferences.theme === option.value}
                    disabled={!hydrated}
                    onClick={() => setPreference("theme", option.value)}
                  >
                    {option.icon}
                    {option.label}
                  </SegmentButton>
                ))}
              </div>
            }
          />

          <SettingRow
            title="配色风格"
            description="用于主按钮、选中状态、链接和焦点提示，不改变风险等级等语义色。暖橙会同时换用暖色纸感中性色。"
            control={
              <div className="flex flex-wrap gap-1.5" role="group" aria-label="配色风格">
                {accentOptions.map((option) => {
                  const active = preferences.accent === option.value;
                  return (
                    <button
                      key={option.value}
                      type="button"
                      aria-pressed={active}
                      disabled={!hydrated}
                      title={option.description}
                      onClick={() => setPreference("accent", option.value)}
                      className={`inline-flex min-h-9 items-center gap-2 rounded-md border px-2.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-1 disabled:cursor-wait disabled:opacity-60 ${
                        active
                          ? "border-brand-300 bg-brand-50 text-brand-800 dark:border-brand-500/50 dark:bg-brand-500/15 dark:text-brand-200"
                          : "border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:text-slate-900"
                      }`}
                    >
                      <span
                        className={`h-3 w-3 rounded-full ring-2 ring-white ${option.swatch}`}
                        aria-hidden="true"
                      />
                      {option.label}
                      {active ? (
                        <Check className="h-3 w-3" strokeWidth={2.2} aria-hidden="true" />
                      ) : null}
                    </button>
                  );
                })}
              </div>
            }
          />

          <SettingRow
            title="列表密度"
            description="紧凑模式会缩小表格行高，在同一屏内展示更多业务记录。"
            control={
              <div
                className="inline-flex rounded-md border border-slate-200 bg-slate-50 p-0.5"
                role="group"
                aria-label="列表密度"
              >
                {densityOptions.map((option) => (
                  <SegmentButton
                    key={option.value}
                    active={preferences.density === option.value}
                    disabled={!hydrated}
                    onClick={() => setPreference("density", option.value)}
                  >
                    {option.icon}
                    {option.label}
                  </SegmentButton>
                ))}
              </div>
            }
          />

          <div className="flex items-start gap-2.5 border-t border-slate-100 bg-slate-50/70 px-5 py-3.5 text-xs leading-5 text-slate-500">
            <SunMoon className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" strokeWidth={1.8} aria-hidden="true" />
            <p>登录页同样会沿用当前浏览器的外观设置。清除站点数据后，外观将恢复为系统默认。</p>
          </div>
        </section>

        <aside className="panel overflow-hidden xl:sticky xl:top-0">
          <div className="panel-header">
            <div>
              <h2 className="section-title">实时预览</h2>
              <p className="mt-0.5 text-xs text-slate-500">用供应商列表检查当前组合</p>
            </div>
            <span className="rounded border border-slate-200 bg-slate-50 px-1.5 py-0.5 text-[10px] font-medium text-slate-500">
              本机
            </span>
          </div>

          <div className="space-y-2 px-4 py-3.5">
            <div className="flex items-center justify-between text-[11px] text-slate-500">
              <span>当前主题</span>
              <strong className="font-medium text-slate-700">
                {{ system: "跟随系统", light: "浅色", dark: "深色" }[preferences.theme]}
                {preferences.theme === "system"
                  ? ` · ${resolvedTheme === "dark" ? "深色" : "浅色"}`
                  : ""}
              </strong>
            </div>
            <div className="flex items-center justify-between text-[11px] text-slate-500">
              <span>配色风格与密度</span>
              <strong className="font-medium text-slate-700">
                {accentOptions.find((option) => option.value === preferences.accent)?.label}
                {" · "}
                {preferences.density === "compact" ? "紧凑" : "舒适"}
              </strong>
            </div>
          </div>

          <div className="border-t border-slate-200 px-4 py-4">
            <div className="mb-2.5 flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-700">供应商名录</span>
              <span className="text-[11px] text-slate-400">3 条记录</span>
            </div>
            <div className="overflow-hidden rounded-md border border-slate-200">
              <DataTable
                columns={previewColumns}
                rows={previewSuppliers}
                rowKey={(supplier) => supplier.code}
                minWidth="340px"
              />
            </div>
          </div>

          <p className="sr-only" aria-live="polite">
            当前使用{{ system: "跟随系统", light: "浅色", dark: "深色" }[preferences.theme]}主题，
            {accentOptions.find((option) => option.value === preferences.accent)?.label}配色风格，
            {preferences.density === "compact" ? "紧凑" : "舒适"}列表密度。
          </p>
        </aside>
      </div>
    </div>
  );
}
