"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import {
  APPEARANCE_STORAGE_KEY,
  APPEARANCE_TRANSITION_MS,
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
const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

function canAnimateAppearance() {
  return (
    typeof document.startViewTransition === "function" &&
    !window.matchMedia(REDUCED_MOTION_QUERY).matches
  );
}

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
  const appliedRef = useRef<Pick<AppearancePreferences, "accent"> & { resolvedTheme: ResolvedTheme } | null>(
    null
  );

  useEffect(() => {
    setPreferences(readAppearancePreferences(localStorage));
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;

    const root = document.documentElement;
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const clearTransitionDuration = () => {
      root.style.removeProperty("--appearance-transition-duration");
    };
    const synchronize = () => {
      const nextResolvedTheme = resolveTheme(preferences.theme, media.matches);
      const previous = appliedRef.current;
      const shouldAnimate =
        previous !== null &&
        (previous.resolvedTheme !== nextResolvedTheme || previous.accent !== preferences.accent);

      const commit = () => applyAppearancePreferences(preferences, nextResolvedTheme);

      if (shouldAnimate && canAnimateAppearance()) {
        root.style.setProperty(
          "--appearance-transition-duration",
          `${APPEARANCE_TRANSITION_MS}ms`
        );
        const transition = document.startViewTransition(commit);
        void transition.finished.then(clearTransitionDuration, clearTransitionDuration);
      } else {
        commit();
      }

      appliedRef.current = { accent: preferences.accent, resolvedTheme: nextResolvedTheme };
      setResolvedTheme(nextResolvedTheme);
    };

    synchronize();
    if (preferences.theme !== "system") return;
    media.addEventListener("change", synchronize);
    return () => media.removeEventListener("change", synchronize);
  }, [hydrated, preferences]);

  useEffect(() => {
    return () => {
      document.documentElement.style.removeProperty("--appearance-transition-duration");
    };
  }, []);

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
