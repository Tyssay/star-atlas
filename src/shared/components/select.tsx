"use client";

import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode
} from "react";
import { createPortal } from "react-dom";
import { Check, ChevronDown } from "lucide-react";

export type SelectOption = {
  value: string;
  label: ReactNode;
  disabled?: boolean;
};

export type SelectProps = {
  options: SelectOption[];
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  name?: string;
  id?: string;
  disabled?: boolean;
  required?: boolean;
  placeholder?: string;
  size?: "sm" | "md";
  className?: string;
  invalid?: boolean;
  "aria-label"?: string;
  "aria-labelledby"?: string;
};

type PopupPosition = {
  left: number;
  width: number;
  top?: number;
  bottom?: number;
  maxHeight: number;
};

function firstEnabledValue(options: SelectOption[]) {
  return options.find((option) => !option.disabled)?.value ?? "";
}

const triggerBase =
  "flex w-full cursor-pointer items-center justify-between gap-2 rounded-md border bg-white text-left shadow-xs outline-none transition-colors duration-150 focus-visible:border-brand-500 focus-visible:ring-2 focus-visible:ring-brand-100 disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-400";

export function Select({
  options,
  value: controlledValue,
  defaultValue,
  onChange,
  name,
  id,
  disabled = false,
  required = false,
  placeholder = "请选择",
  size = "md",
  className = "",
  invalid = false,
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledBy
}: SelectProps) {
  const generatedId = useId();
  const triggerId = id ?? `${generatedId}-trigger`;
  const listId = `${generatedId}-listbox`;

  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  const [internalValue, setInternalValue] = useState(() => defaultValue ?? firstEnabledValue(options));
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const [position, setPosition] = useState<PopupPosition | null>(null);

  const currentValue = controlledValue !== undefined ? controlledValue : internalValue;
  const selectedOption = options.find((option) => option.value === currentValue);
  const selectedIndex = options.findIndex((option) => option.value === currentValue);

  useEffect(() => {
    const form = rootRef.current?.closest("form");
    if (!form) return;
    const handleReset = () => {
      if (controlledValue === undefined) {
        setInternalValue(defaultValue ?? firstEnabledValue(options));
      }
    };
    form.addEventListener("reset", handleReset);
    return () => form.removeEventListener("reset", handleReset);
  }, [controlledValue, defaultValue, options]);

  const updatePosition = useCallback(() => {
    const trigger = triggerRef.current;
    if (!trigger) return;
    const rect = trigger.getBoundingClientRect();
    const gap = 4;
    const viewportPadding = 8;
    const width = Math.min(Math.max(rect.width, 148), window.innerWidth - viewportPadding * 2);
    const left = Math.max(
      viewportPadding,
      Math.min(rect.left, window.innerWidth - width - viewportPadding)
    );
    const spaceBelow = window.innerHeight - rect.bottom - gap - viewportPadding;
    const spaceAbove = rect.top - gap - viewportPadding;
    const openUp = spaceBelow < 160 && spaceAbove > spaceBelow;
    setPosition({
      left,
      width,
      maxHeight: Math.max(96, Math.min(288, openUp ? spaceAbove : spaceBelow)),
      ...(openUp
        ? { bottom: window.innerHeight - rect.top + gap }
        : { top: rect.bottom + gap })
    });
  }, []);

  const openList = useCallback(() => {
    if (disabled) return;
    updatePosition();
    setActiveIndex(selectedIndex >= 0 ? selectedIndex : options.findIndex((option) => !option.disabled));
    setOpen(true);
  }, [disabled, options, selectedIndex, updatePosition]);

  useEffect(() => {
    if (!open) return;
    const handleViewportChange = () => updatePosition();
    window.addEventListener("resize", handleViewportChange);
    window.addEventListener("scroll", handleViewportChange, true);
    return () => {
      window.removeEventListener("resize", handleViewportChange);
      window.removeEventListener("scroll", handleViewportChange, true);
    };
  }, [open, updatePosition]);

  useEffect(() => {
    if (!open) return;
    const handlePointerDown = (event: PointerEvent) => {
      const target = event.target as Node;
      if (triggerRef.current?.contains(target) || listRef.current?.contains(target)) return;
      setOpen(false);
    };
    document.addEventListener("pointerdown", handlePointerDown, true);
    return () => document.removeEventListener("pointerdown", handlePointerDown, true);
  }, [open]);

  useEffect(() => {
    if (!open || activeIndex < 0) return;
    const node = listRef.current?.querySelector<HTMLElement>(`[data-index="${activeIndex}"]`);
    node?.scrollIntoView({ block: "nearest" });
  }, [open, activeIndex]);

  function selectOption(nextValue: string) {
    if (controlledValue === undefined) setInternalValue(nextValue);
    onChange?.(nextValue);
    setOpen(false);
    triggerRef.current?.focus();
  }

  function moveActive(step: 1 | -1) {
    const enabledIndexes = options
      .map((option, index) => (option.disabled ? -1 : index))
      .filter((index) => index >= 0);
    if (!enabledIndexes.length) return;
    const currentPosition = enabledIndexes.indexOf(activeIndex);
    const nextPosition =
      currentPosition === -1
        ? step === 1
          ? 0
          : enabledIndexes.length - 1
        : (currentPosition + step + enabledIndexes.length) % enabledIndexes.length;
    setActiveIndex(enabledIndexes[nextPosition]);
  }

  function handleKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    if (disabled) return;
    if (!open) {
      if (event.key === "ArrowDown" || event.key === "ArrowUp" || event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        openList();
      }
      return;
    }
    switch (event.key) {
      case "ArrowDown":
        event.preventDefault();
        moveActive(1);
        break;
      case "ArrowUp":
        event.preventDefault();
        moveActive(-1);
        break;
      case "Home": {
        event.preventDefault();
        const first = options.findIndex((option) => !option.disabled);
        if (first >= 0) setActiveIndex(first);
        break;
      }
      case "End": {
        event.preventDefault();
        for (let index = options.length - 1; index >= 0; index -= 1) {
          if (!options[index].disabled) {
            setActiveIndex(index);
            break;
          }
        }
        break;
      }
      case "Enter":
      case " ": {
        event.preventDefault();
        const active = options[activeIndex];
        if (active && !active.disabled) selectOption(active.value);
        break;
      }
      case "Escape":
        event.preventDefault();
        setOpen(false);
        break;
      case "Tab":
        setOpen(false);
        break;
      default:
        break;
    }
  }

  return (
    <>
      <div ref={rootRef} className={`relative ${className}`}>
        <button
          ref={triggerRef}
          type="button"
          id={triggerId}
          role="combobox"
          aria-haspopup="listbox"
          aria-expanded={open}
          aria-controls={open ? listId : undefined}
          aria-activedescendant={open && activeIndex >= 0 ? `${listId}-option-${activeIndex}` : undefined}
          aria-label={ariaLabel}
          aria-labelledby={ariaLabelledBy}
          aria-required={required || undefined}
          aria-invalid={invalid || undefined}
          disabled={disabled}
          onClick={() => (open ? setOpen(false) : openList())}
          onKeyDown={handleKeyDown}
          className={`${triggerBase} ${
            size === "sm" ? "h-8 px-2.5 text-xs" : "min-h-9 px-3 py-1.5 text-[13px]"
          } ${invalid ? "border-red-500" : "border-slate-300 hover:border-slate-400"} ${
            open ? "border-brand-500 ring-2 ring-brand-100" : ""
          }`}
        >
          <span className={`truncate ${selectedOption ? "text-slate-800" : "text-slate-400"}`}>
            {selectedOption ? selectedOption.label : placeholder}
          </span>
          <ChevronDown
            className={`h-4 w-4 shrink-0 text-slate-400 transition-transform duration-150 ${open ? "rotate-180" : ""}`}
            strokeWidth={1.8}
            aria-hidden="true"
          />
        </button>
        {name ? <input type="hidden" name={name} value={currentValue} /> : null}
      </div>
      {open && position
        ? createPortal(
            <div
              ref={listRef}
              id={listId}
              role="listbox"
              aria-label={ariaLabel}
              aria-labelledby={ariaLabelledBy}
              style={{
                position: "fixed",
                left: position.left,
                width: position.width,
                maxHeight: position.maxHeight,
                zIndex: 80,
                ...(position.top !== undefined ? { top: position.top } : { bottom: position.bottom })
              }}
              className="overflow-y-auto rounded-lg border border-slate-200 bg-white py-1 shadow-card"
              onMouseDown={(event) => event.preventDefault()}
            >
              {options.map((option, index) => {
                const isSelected = option.value === currentValue;
                const isActive = index === activeIndex;
                return (
                  <div
                    key={option.value}
                    id={`${listId}-option-${index}`}
                    data-index={index}
                    role="option"
                    aria-selected={isSelected}
                    aria-disabled={option.disabled || undefined}
                    onMouseEnter={() => {
                      if (!option.disabled) setActiveIndex(index);
                    }}
                    onClick={() => {
                      if (!option.disabled) selectOption(option.value);
                    }}
                    className={`mx-1 flex items-center justify-between gap-2 rounded-md px-2.5 py-1.5 text-[13px] ${
                      option.disabled
                        ? "cursor-not-allowed text-slate-300"
                        : isActive
                          ? "cursor-pointer bg-brand-50 text-brand-700"
                          : "cursor-pointer text-slate-700"
                    } ${isSelected ? "font-medium" : ""}`}
                  >
                    <span className="truncate">{option.label}</span>
                    {isSelected ? (
                      <Check className="h-3.5 w-3.5 shrink-0 text-brand-600" strokeWidth={2} aria-hidden="true" />
                    ) : null}
                  </div>
                );
              })}
            </div>,
            document.body
          )
        : null}
    </>
  );
}
