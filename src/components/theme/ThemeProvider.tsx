"use client";

import { ThemeProvider as NextThemesProvider } from "next-themes";
import type { ReactNode } from "react";
import type { ThemeMode } from "@/types/portfolio";

type ThemeProviderProps = {
  children: ReactNode;
  defaultMode: ThemeMode;
};

export function ThemeProvider({ children, defaultMode }: ThemeProviderProps) {
  return (
    <NextThemesProvider
      attribute="class"
      defaultTheme={defaultMode}
      enableSystem
      disableTransitionOnChange
      storageKey="devfolio-theme"
    >
      {children}
    </NextThemesProvider>
  );
}
