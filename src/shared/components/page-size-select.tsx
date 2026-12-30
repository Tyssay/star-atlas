"use client";

import { useRouter } from "next/navigation";
import { Select } from "./select";

export type PageSizeOption = {
  value: number;
  label: string;
  href: string;
};

export function PageSizeSelect({ value, options }: { value: number; options: PageSizeOption[] }) {
  const router = useRouter();
  const current = options.find((option) => option.value === value) ?? options[0];

  return (
    <Select
      size="sm"
      className="w-[104px]"
      aria-label="每页条数"
      value={String(current?.value ?? value)}
      options={options.map((option) => ({ value: String(option.value), label: option.label }))}
      onChange={(next) => {
        const target = options.find((option) => String(option.value) === next);
        if (target && target.value !== value) router.push(target.href);
      }}
    />
  );
}
