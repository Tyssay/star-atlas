"use client";

import {
  useEffect,
  useId,
  useRef,
  useState,
  type MouseEvent,
  type ReactNode
} from "react";
import { createPortal } from "react-dom";
import { LoaderCircle } from "lucide-react";

const FOCUSABLE_SELECTOR = [
  "a[href]",
  "button:not([disabled])",
  "input:not([disabled]):not([type='hidden'])",
  "select:not([disabled])",
  "textarea:not([disabled])",
  "[tabindex]:not([tabindex='-1'])"
].join(",");

export interface DialogProps {
  open: boolean;
  title: string;
  description?: string;
  children?: ReactNode;
  onClose: () => void;
  onConfirm: () => void;
  confirmLabel?: string;
  cancelLabel?: string;
  pendingLabel?: string;
  pending?: boolean;
  confirmDisabled?: boolean;
  confirmTone?: "primary" | "danger";
  closeOnEscape?: boolean;
  closeOnBackdrop?: boolean;
  size?: "sm" | "md" | "lg";
  className?: string;
}

function getFocusableElements(root: HTMLElement) {
  return Array.from(root.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)).filter(
    (element) => {
      const styles = window.getComputedStyle(element);
      return styles.display !== "none" && styles.visibility !== "hidden";
    }
  );
}

const sizeClasses = {
  sm: "sm:max-w-[420px]",
  md: "sm:max-w-[560px]",
  lg: "sm:max-w-[720px]"
} as const;

export function Dialog({
  open,
  title,
  description,
  children,
  onClose,
  onConfirm,
  confirmLabel = "确认",
  cancelLabel = "取消",
  pendingLabel = confirmLabel,
  pending = false,
  confirmDisabled = false,
  confirmTone = "primary",
  closeOnEscape = true,
  closeOnBackdrop = true,
  size = "md",
  className = ""
}: DialogProps) {
  const titleId = useId();
  const descriptionId = useId();
  const panelRef = useRef<HTMLElement>(null);
  const onCloseRef = useRef(onClose);
  const pendingRef = useRef(pending);
  const closeOnEscapeRef = useRef(closeOnEscape);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    onCloseRef.current = onClose;
    pendingRef.current = pending;
    closeOnEscapeRef.current = closeOnEscape;
  }, [closeOnEscape, onClose, pending]);

  useEffect(() => {
    if (!open || !mounted || !panelRef.current) return;
    const panel = panelRef.current;
    const previousFocus =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const previousOverflow = document.body.style.overflow;

    document.body.style.overflow = "hidden";
    const firstFocusable = getFocusableElements(panel)[0];
    (firstFocusable ?? panel).focus({ preventScroll: true });

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.defaultPrevented) return;

      if (event.key === "Escape" && closeOnEscapeRef.current && !pendingRef.current) {
        event.preventDefault();
        onCloseRef.current();
        return;
      }

      if (event.key !== "Tab") return;
      const focusable = getFocusableElements(panel);
      if (!focusable.length) {
        event.preventDefault();
        panel.focus();
        return;
      }

      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      const activeElement = document.activeElement;
      if (event.shiftKey && (activeElement === first || !panel.contains(activeElement))) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && (activeElement === last || !panel.contains(activeElement))) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = previousOverflow;
      previousFocus?.focus({ preventScroll: true });
    };
  }, [mounted, open]);

  if (!open || !mounted) return null;

  function handleBackdropMouseDown(event: MouseEvent<HTMLDivElement>) {
    if (
      closeOnBackdrop &&
      !pending &&
      event.target === event.currentTarget
    ) {
      onClose();
    }
  }

  return createPortal(
    <div
      className="dialog-backdrop"
      onMouseDown={handleBackdropMouseDown}
    >
      <section
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={description ? descriptionId : undefined}
        aria-busy={pending || undefined}
        tabIndex={-1}
        className={`dialog-panel ${sizeClasses[size]} ${className}`}
      >
        <header className="dialog-header">
          <div className="min-w-0">
            <h2 id={titleId} className="section-title">
              {title}
            </h2>
            {description ? (
              <p id={descriptionId} className="mt-1 text-[13px] leading-5 text-slate-500">
                {description}
              </p>
            ) : null}
          </div>
        </header>

        {children ? (
          <div className="min-h-0 flex-1 overflow-y-auto px-5 py-4">
            {children}
          </div>
        ) : null}

        <footer className="dialog-footer">
          <button
            type="button"
            className="btn-secondary"
            disabled={pending}
            onClick={onClose}
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            className={confirmTone === "danger" ? "btn-danger" : "btn-primary"}
            disabled={pending || confirmDisabled}
            onClick={onConfirm}
          >
            {pending ? (
              <LoaderCircle
                className="h-3.5 w-3.5 animate-spin"
                strokeWidth={2}
                aria-hidden="true"
              />
            ) : null}
            {pending ? pendingLabel : confirmLabel}
          </button>
        </footer>
      </section>
    </div>,
    document.body
  );
}
