"use client";

import { useId, type ReactNode } from "react";
import { cn } from "@/lib/utils";

const controlClass =
  "min-h-11 w-full rounded-2xl border border-border bg-background px-3 py-2 text-sm text-foreground outline-none focus-visible:ring-2 focus-visible:ring-accent";

export function Field({
  label,
  value,
  onChange,
  multiline = false,
  type = "text",
  placeholder,
  className,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  multiline?: boolean;
  type?: "text" | "email" | "password" | "url";
  placeholder?: string;
  className?: string;
}) {
  const id = useId();
  const shared = {
    id,
    value,
    placeholder,
    className: cn(controlClass, multiline && "min-h-28", className),
    onChange: (event: { target: { value: string } }) => onChange(event.target.value),
  };

  return (
    <label htmlFor={id} className="grid gap-1.5 text-sm font-medium">
      {label}
      {multiline ? <textarea {...shared} /> : <input {...shared} type={type} autoComplete="off" />}
    </label>
  );
}

export function SelectField({
  label,
  value,
  onChange,
  children,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  children: ReactNode;
}) {
  const id = useId();
  return (
    <label htmlFor={id} className="grid gap-1.5 text-sm font-medium">
      {label}
      <select
        id={id}
        value={value}
        className={controlClass}
        onChange={(event) => onChange(event.target.value)}
      >
        {children}
      </select>
    </label>
  );
}

export function CheckField({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}) {
  return (
    <label className="flex min-h-11 items-center gap-2 text-sm font-medium">
      <input
        type="checkbox"
        checked={checked}
        className="size-4 accent-accent"
        onChange={(event) => onChange(event.target.checked)}
      />
      {label}
    </label>
  );
}

export function Notice({ tone, children }: { tone: "error" | "ok"; children: string }) {
  return (
    <p
      role={tone === "error" ? "alert" : "status"}
      className={tone === "error" ? "text-sm text-red-700 dark:text-red-300" : "text-sm text-muted"}
    >
      {children}
    </p>
  );
}
