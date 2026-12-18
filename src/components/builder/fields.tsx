"use client";

import { useId, type ReactNode } from "react";
import { cn } from "@/lib/utils";

const controlClass =
  "min-h-11 w-full rounded-2xl border border-border bg-background px-3 py-2 text-sm text-foreground outline-none focus-visible:ring-2 focus-visible:ring-accent";

export function actionLabel(pending: boolean, pendingLabel: string, idle: string, active: string): string {
  return pending && pendingLabel === active ? active : idle;
}

export function Field({
  label,
  value,
  onChange,
  multiline = false,
  type = "text",
  placeholder,
  className,
  required = false,
  error,
  autoComplete = "off",
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  multiline?: boolean;
  type?: "text" | "email" | "password" | "url";
  placeholder?: string;
  className?: string;
  required?: boolean;
  error?: string;
  autoComplete?: string;
}) {
  const id = useId();
  const errorId = `${id}-error`;
  const shared = {
    id,
    value,
    placeholder,
    "aria-required": required || undefined,
    "aria-invalid": error ? true : undefined,
    "aria-describedby": error ? errorId : undefined,
    className: cn(controlClass, error && "border-red-700 dark:border-red-300", multiline && "min-h-28", className),
    onChange: (event: { target: { value: string } }) => onChange(event.target.value),
  };

  return (
    <div className="grid gap-1.5">
      <label htmlFor={id} className="text-sm font-medium">
        {label}
        {required ? (
          <span aria-hidden="true"> *</span>
        ) : null}
      </label>
      {multiline ? <textarea {...shared} /> : <input {...shared} type={type} autoComplete={autoComplete} />}
      {error ? (
        <p id={errorId} className="text-sm text-red-700 dark:text-red-300">
          {error}
        </p>
      ) : null}
    </div>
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
