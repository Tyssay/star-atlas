export const APPEARANCE_STORAGE_KEY = "star-atlas-appearance";
export const LEGACY_THEME_STORAGE_KEY = "star-atlas-theme";
export const APPEARANCE_TRANSITION_MS = 150;

export const THEME_MODES = ["system", "light", "dark"] as const;
export const ACCENT_COLORS = ["blue", "teal", "violet", "orange"] as const;
export const INTERFACE_DENSITIES = ["comfortable", "compact"] as const;

export type ThemeMode = (typeof THEME_MODES)[number];
export type AccentColor = (typeof ACCENT_COLORS)[number];
export type InterfaceDensity = (typeof INTERFACE_DENSITIES)[number];
export type ResolvedTheme = Exclude<ThemeMode, "system">;

export type AppearancePreferences = {
  theme: ThemeMode;
  accent: AccentColor;
  density: InterfaceDensity;
};

export const DEFAULT_APPEARANCE: AppearancePreferences = {
  theme: "system",
  accent: "blue",
  density: "comfortable"
};

export const APPEARANCE_BOOTSTRAP_SCRIPT = `(function(){var root=document.documentElement;var theme="${DEFAULT_APPEARANCE.theme}",accent="${DEFAULT_APPEARANCE.accent}",density="${DEFAULT_APPEARANCE.density}";try{var raw=localStorage.getItem("${APPEARANCE_STORAGE_KEY}");var value=raw?JSON.parse(raw):null;if(value&&typeof value==="object"){if(${JSON.stringify(THEME_MODES)}.indexOf(value.theme)!==-1)theme=value.theme;if(${JSON.stringify(ACCENT_COLORS)}.indexOf(value.accent)!==-1)accent=value.accent;if(${JSON.stringify(INTERFACE_DENSITIES)}.indexOf(value.density)!==-1)density=value.density;}else{var legacy=localStorage.getItem("${LEGACY_THEME_STORAGE_KEY}");if(legacy==="light"||legacy==="dark")theme=legacy;}}catch(error){}var dark=theme==="dark"||(theme==="system"&&window.matchMedia("(prefers-color-scheme: dark)").matches);root.classList.toggle("dark",dark);root.dataset.accent=accent;root.dataset.density=density;})();`;

type AppearanceStorage = Pick<Storage, "getItem" | "setItem" | "removeItem">;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function includesValue<T extends string>(values: readonly T[], value: unknown): value is T {
  return typeof value === "string" && values.includes(value as T);
}

export function normalizeAppearance(value: unknown): AppearancePreferences {
  if (!isRecord(value)) return DEFAULT_APPEARANCE;

  return {
    theme: includesValue(THEME_MODES, value.theme) ? value.theme : DEFAULT_APPEARANCE.theme,
    accent: includesValue(ACCENT_COLORS, value.accent) ? value.accent : DEFAULT_APPEARANCE.accent,
    density: includesValue(INTERFACE_DENSITIES, value.density)
      ? value.density
      : DEFAULT_APPEARANCE.density
  };
}

export function readAppearancePreferences(storage: AppearanceStorage): AppearancePreferences {
  try {
    const raw = storage.getItem(APPEARANCE_STORAGE_KEY);
    if (raw) return normalizeAppearance(JSON.parse(raw));

    const legacyTheme = storage.getItem(LEGACY_THEME_STORAGE_KEY);
    if (legacyTheme === "light" || legacyTheme === "dark") {
      return { ...DEFAULT_APPEARANCE, theme: legacyTheme };
    }
  } catch {
    return DEFAULT_APPEARANCE;
  }

  return DEFAULT_APPEARANCE;
}

export function writeAppearancePreferences(
  storage: AppearanceStorage,
  preferences: AppearancePreferences
) {
  storage.setItem(APPEARANCE_STORAGE_KEY, JSON.stringify(preferences));
  storage.removeItem(LEGACY_THEME_STORAGE_KEY);
}

export function resolveTheme(theme: ThemeMode, systemPrefersDark: boolean): ResolvedTheme {
  if (theme === "system") return systemPrefersDark ? "dark" : "light";
  return theme;
}

export function applyAppearancePreferences(
  preferences: AppearancePreferences,
  resolvedTheme: ResolvedTheme,
  root: HTMLElement = document.documentElement
) {
  root.classList.toggle("dark", resolvedTheme === "dark");
  root.dataset.accent = preferences.accent;
  root.dataset.density = preferences.density;
}

export function isDefaultAppearance(preferences: AppearancePreferences) {
  return (
    preferences.theme === DEFAULT_APPEARANCE.theme &&
    preferences.accent === DEFAULT_APPEARANCE.accent &&
    preferences.density === DEFAULT_APPEARANCE.density
  );
}
