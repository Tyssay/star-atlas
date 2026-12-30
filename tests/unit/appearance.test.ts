import { describe, expect, it } from "vitest";
import {
  ACCENT_COLORS,
  APPEARANCE_BOOTSTRAP_SCRIPT,
  APPEARANCE_STORAGE_KEY,
  DEFAULT_APPEARANCE,
  LEGACY_THEME_STORAGE_KEY,
  applyAppearancePreferences,
  normalizeAppearance,
  readAppearancePreferences,
  resolveTheme,
  writeAppearancePreferences
} from "@/shared/lib/appearance";

function createStorage(initial: Record<string, string> = {}) {
  const values = new Map(Object.entries(initial));
  return {
    getItem(key: string) {
      return values.get(key) ?? null;
    },
    setItem(key: string, value: string) {
      values.set(key, value);
    },
    removeItem(key: string) {
      values.delete(key);
    }
  } satisfies Pick<Storage, "getItem" | "setItem" | "removeItem">;
}

describe("外观偏好", () => {
  it("规范化部分配置并为非法字段回退默认值", () => {
    expect(normalizeAppearance({ theme: "dark", accent: "violet", density: "unknown" })).toEqual({
      theme: "dark",
      accent: "violet",
      density: "comfortable"
    });
    expect(normalizeAppearance("invalid")).toEqual(DEFAULT_APPEARANCE);
  });

  it("读取旧主题配置并写入新的外观配置", () => {
    const storage = createStorage({ [LEGACY_THEME_STORAGE_KEY]: "dark" });
    expect(readAppearancePreferences(storage)).toEqual({
      ...DEFAULT_APPEARANCE,
      theme: "dark"
    });

    const preferences = { theme: "light", accent: "teal", density: "compact" } as const;
    writeAppearancePreferences(storage, preferences);
    expect(storage.getItem(APPEARANCE_STORAGE_KEY)).toBe(JSON.stringify(preferences));
    expect(storage.getItem(LEGACY_THEME_STORAGE_KEY)).toBeNull();
    expect(readAppearancePreferences(storage)).toEqual(preferences);
  });

  it("解析系统主题并将偏好同步到文档根节点", () => {
    expect(resolveTheme("system", true)).toBe("dark");
    expect(resolveTheme("system", false)).toBe("light");
    expect(resolveTheme("dark", false)).toBe("dark");

    const root = document.createElement("html");
    root.classList.add("dark");
    applyAppearancePreferences(
      { theme: "system", accent: "teal", density: "compact" },
      "light",
      root
    );

    expect(root.classList.contains("dark")).toBe(false);
    expect(root.dataset.accent).toBe("teal");
    expect(root.dataset.density).toBe("compact");
  });

  it("接受暖橙配色并忽略未知配色", () => {
    expect(ACCENT_COLORS).toContain("orange");
    expect(normalizeAppearance({ accent: "orange" }).accent).toBe("orange");
    expect(normalizeAppearance({ accent: "crimson" }).accent).toBe("blue");
  });
});

function runBootstrapScript(stored: Record<string, string>) {
  const classes = new Set<string>();
  const dataset: Record<string, string> = {};
  const root = {
    classList: {
      toggle(name: string, force: boolean) {
        if (force) classes.add(name);
        else classes.delete(name);
      }
    },
    dataset
  };
  const storage = { getItem: (key: string) => stored[key] ?? null };
  const mediaWindow = { matchMedia: () => ({ matches: false }) };
  new Function("document", "localStorage", "window", APPEARANCE_BOOTSTRAP_SCRIPT)(
    { documentElement: root },
    storage,
    mediaWindow
  );
  return { dataset, dark: classes.has("dark") };
}

describe("外观引导脚本", () => {
  it("在首屏渲染前恢复已存储的暖橙与深色主题", () => {
    const result = runBootstrapScript({
      [APPEARANCE_STORAGE_KEY]: JSON.stringify({
        theme: "dark",
        accent: "orange",
        density: "compact"
      })
    });

    expect(result.dark).toBe(true);
    expect(result.dataset.accent).toBe("orange");
    expect(result.dataset.density).toBe("compact");
  });

  it("忽略未知配色并回退到默认配色", () => {
    const result = runBootstrapScript({
      [APPEARANCE_STORAGE_KEY]: JSON.stringify({
        theme: "light",
        accent: "crimson",
        density: "compact"
      })
    });

    expect(result.dark).toBe(false);
    expect(result.dataset.accent).toBe("blue");
  });
});
