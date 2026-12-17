import type { ReactNode } from "react";

export function EmptyState({ children }: { children: ReactNode }) {
  return (
    <p className="rounded-2xl border border-dashed border-border px-6 py-10 text-center text-muted">{children}</p>
  );
}
