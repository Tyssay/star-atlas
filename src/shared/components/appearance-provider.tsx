"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import {
  APPEARANCE_STORAGE_KEY,
  DEFAULT_APPEARANCE,
  LEGACY_THEME_STORAGE_KEY,
  type AppearancePreferences,
  type ResolvedTheme,
  applyAppearancePreferences,
  readAppearancePreferences,
  resolveTheme,
  writeAppearancePreferences
} from "@/shared/lib/appearance";

type AppearanceContextValue = {
  preferences: AppearancePreferences;
  resolvedTheme: ResolvedTheme;
  hydrated: boolean;
  setPreference: <Key extends keyof AppearancePreferences>(
    key: Key,
    value: AppearancePreferences[Key]
  ) => void;
  resetAppearance: () => void;
};

const AppearanceContext = createContext<AppearanceContextValue | null>(null);

function persistAppearance(preferences: AppearancePreferences) {
  try {
    writeAppearancePreferences(localStorage, preferences);
  } catch {
    // 隐私模式或存储受限时，本次会话仍可正常切换外观
  }
}

export function AppearanceProvider({ children }: { children: React.ReactNode }) {
  const [preferences, setPreferences] = useState(DEFAULT_APPEARANCE);
  const [resolvedTheme, setResolvedTheme] = useState<ResolvedTheme>("light");
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setPreferences(readAppearancePreferences(localStorage));
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;

    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const synchronize = () => {
      const nextResolvedTheme = resolveTheme(preferences.theme, media.matches);
      applyAppearancePreferences(preferences, nextResolvedTheme);
      setResolvedTheme(nextResolvedTheme);
    };

    synchronize();
    if (preferences.theme !== "system") return;
    media.addEventListener("change", synchronize);
    return () => media.removeEventListener("change", synchronize);
  }, [hydrated, preferences]);

  useEffect(() => {
    const onStorage = (event: StorageEvent) => {
      if (
        event.key !== null &&
        event.key !== APPEARANCE_STORAGE_KEY &&
        event.key !== LEGACY_THEME_STORAGE_KEY
      ) {
        return;
      }
      setPreferences(readAppearancePreferences(localStorage));
    };

    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const setPreference = useCallback(
    <Key extends keyof AppearancePreferences>(key: Key, value: AppearancePreferences[Key]) => {
      setPreferences((current) => {
        const next = { ...current, [key]: value };
        persistAppearance(next);
        return next;
      });
    },
    []
  );

  const resetAppearance = useCallback(() => {
    persistAppearance(DEFAULT_APPEARANCE);
    setPreferences(DEFAULT_APPEARANCE);
  }, []);

  const value = useMemo(
    () => ({ preferences, resolvedTheme, hydrated, setPreference, resetAppearance }),
    [preferences, resolvedTheme, hydrated, setPreference, resetAppearance]
  );

  return <AppearanceContext.Provider value={value}>{children}</AppearanceContext.Provider>;
}

export function useAppearance() {
  const context = useContext(AppearanceContext);
  if (!context) throw new Error("useAppearance 必须在 AppearanceProvider 内使用");
  return context;
}
