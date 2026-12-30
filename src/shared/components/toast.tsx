"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode
} from "react";
import {
  Check,
  CircleAlert,
  Info,
  TriangleAlert,
  X,
  type LucideIcon
} from "lucide-react";

export type ToastType = "success" | "error" | "warning" | "info";
export type ToastPosition = "bottom-right" | "top-center";

export interface ToastInput {
  title: string;
  description?: string;
  type?: ToastType;
  position?: ToastPosition;
  duration?: number;
  action?: ToastAction;
}

export interface ToastAction {
  label: string;
  onClick: () => void;
}

interface ToastMessage extends Required<Omit<ToastInput, "description" | "action">> {
  id: number;
  description?: string;
  action?: ToastAction;
}

interface ToastContextValue {
  showToast: (input: ToastInput) => number;
  dismissToast: (id: number) => void;
}

interface ToastPresentation {
  icon: LucideIcon;
  badgeClassName: string;
}

export const DEFAULT_TOAST_DURATION = 4000;

const TOAST_POSITIONS: ToastPosition[] = ["top-center", "bottom-right"];

const POSITION_CLASS_NAMES: Record<ToastPosition, string> = {
  "top-center": "left-1/2 top-4 w-[calc(100vw-2rem)] max-w-[460px] -translate-x-1/2",
  "bottom-right": "bottom-4 right-4 w-[calc(100vw-2rem)] max-w-[440px]"
};

const TOAST_PRESENTATIONS: Record<ToastType, ToastPresentation> = {
  success: {
    icon: Check,
    badgeClassName: "bg-emerald-500 text-white"
  },
  error: {
    icon: CircleAlert,
    badgeClassName: "bg-red-500 text-white"
  },
  warning: {
    icon: TriangleAlert,
    badgeClassName: "bg-amber-500 text-white"
  },
  info: {
    icon: Info,
    badgeClassName: "bg-brand-500 text-white"
  }
};

const ToastContext = createContext<ToastContextValue | null>(null);

function ToastItem({
  toast,
  onDismiss
}: {
  toast: ToastMessage;
  onDismiss: (id: number) => void;
}) {
  const presentation = TOAST_PRESENTATIONS[toast.type];
  const Icon = presentation.icon;

  useEffect(() => {
    if (toast.duration <= 0) return;

    const timer = window.setTimeout(() => onDismiss(toast.id), toast.duration);
    return () => window.clearTimeout(timer);
  }, [onDismiss, toast.duration, toast.id]);

  return (
    <div
      className="toast-item pointer-events-none flex w-full items-start gap-2.5 rounded-xl border border-[rgb(var(--toast-border))] bg-[rgb(var(--toast-surface))] px-3 py-3 text-[rgb(var(--toast-ink))] shadow-toast sm:items-center"
      data-toast-position={toast.position}
    >
      <div
        className="flex min-w-0 flex-1 items-start gap-2.5 sm:items-center"
        role={toast.type === "error" ? "alert" : "status"}
        aria-atomic="true"
      >
        <span
          className={`mt-px inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full sm:mt-0 ${presentation.badgeClassName}`}
          aria-hidden="true"
        >
          <Icon className="h-3 w-3" strokeWidth={2.4} />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-[13px] font-semibold leading-5">{toast.title}</p>
          {toast.description ? (
            <p className="mt-0.5 break-words text-xs leading-5 text-[rgb(var(--toast-muted))]">
              {toast.description}
            </p>
          ) : null}
        </div>
      </div>
      {toast.action ? (
        <button
          type="button"
          className="pointer-events-auto inline-flex min-h-8 shrink-0 items-center justify-center rounded-md bg-brand-600 px-3 text-xs font-semibold text-white transition-colors hover:bg-brand-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-300 focus-visible:ring-offset-2 focus-visible:ring-offset-[rgb(var(--toast-surface))]"
          onClick={toast.action.onClick}
        >
          {toast.action.label}
        </button>
      ) : null}
      <button
        type="button"
        className="pointer-events-auto inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[rgb(var(--toast-muted))] transition-colors hover:bg-[rgb(var(--toast-ink)/0.1)] hover:text-[rgb(var(--toast-ink))] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-300 focus-visible:ring-offset-2 focus-visible:ring-offset-[rgb(var(--toast-surface))]"
        aria-label={`关闭消息：${toast.title}`}
        title="关闭消息"
        onClick={() => onDismiss(toast.id)}
      >
        <X className="h-3.5 w-3.5" strokeWidth={2} aria-hidden="true" />
      </button>
    </div>
  );
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const nextIdRef = useRef(0);

  const dismissToast = useCallback((id: number) => {
    setToasts((current) => current.filter((toast) => toast.id !== id));
  }, []);

  const showToast = useCallback((input: ToastInput) => {
    nextIdRef.current += 1;
    const id = nextIdRef.current;
    const toast: ToastMessage = {
      id,
      title: input.title,
      description: input.description,
      type: input.type ?? "info",
      position: input.position ?? "bottom-right",
      duration: input.duration ?? DEFAULT_TOAST_DURATION,
      action: input.action
    };
    setToasts((current) => [...current, toast]);
    return id;
  }, []);

  const value = useMemo(
    () => ({ showToast, dismissToast }),
    [dismissToast, showToast]
  );

  return (
    <ToastContext.Provider value={value}>
      {children}
      {TOAST_POSITIONS.map((position) => {
        const positionedToasts = toasts.filter((toast) => toast.position === position);
        if (!positionedToasts.length) return null;

        return (
          <div
            key={position}
            className={`pointer-events-none fixed z-[90] flex flex-col gap-2 ${POSITION_CLASS_NAMES[position]}`}
            data-toast-viewport={position}
          >
            {positionedToasts.map((toast) => (
              <ToastItem key={toast.id} toast={toast} onDismiss={dismissToast} />
            ))}
          </div>
        );
      })}
    </ToastContext.Provider>
  );
}

export function useToast() {
  const context = useContext(ToastContext);
  if (!context) throw new Error("useToast 必须在 ToastProvider 内使用");
  return context;
}
