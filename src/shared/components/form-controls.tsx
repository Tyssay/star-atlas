import type { InputHTMLAttributes } from "react";
import { Search } from "lucide-react";
import { Select, type SelectProps } from "./select";

export type SelectFieldProps = Omit<SelectProps, "aria-label" | "size" | "className"> & {
  label: string;
  error?: string;
  className?: string;
};

export function SelectField({
  label,
  error,
  className = "",
  ...props
}: SelectFieldProps) {
  return (
    <div className={className}>
      <span className="label">{label}</span>
      <Select aria-label={label} {...props} invalid={Boolean(error) || props.invalid} />
      {error ? (
        <span className="field-error" role="alert">
          {error}
        </span>
      ) : null}
    </div>
  );
}

export function SearchField({
  label,
  className = "",
  inputClassName = "",
  ...props
}: InputHTMLAttributes<HTMLInputElement> & {
  label?: string;
  className?: string;
  inputClassName?: string;
}) {
  return (
    <label className={className}>
      {label ? <span className="label">{label}</span> : null}
      <span className="relative block">
        <Search
          className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
          strokeWidth={1.8}
          aria-hidden="true"
        />
        <input {...props} className={`input pl-9 ${inputClassName}`} />
      </span>
    </label>
  );
}
