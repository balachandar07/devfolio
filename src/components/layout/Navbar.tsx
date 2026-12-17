"use client";

import { Menu, X } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import { Logo } from "@/components/layout/Logo";
import { Container } from "@/components/layout/Container";
import { ThemeToggle } from "@/components/theme/ThemeToggle";
import { cn } from "@/lib/utils";
import type { NavigationItem } from "@/types/portfolio";

type NavbarProps = {
  brand: string;
  logoSrc: string;
  homeHref: string;
  items: NavigationItem[];
};

export function Navbar({ brand, logoSrc, homeHref, items }: NavbarProps) {
  const [open, setOpen] = useState(false);
  const [activeId, setActiveId] = useState(items[0]?.id ?? "home");
  const menuId = useId();
  const menuRef = useRef<HTMLElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (typeof IntersectionObserver === "undefined") {
      return;
    }

    const sections = items
      .map((item) => document.getElementById(item.id))
      .filter((section): section is HTMLElement => section !== null);

    if (sections.length === 0) {
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((left, right) => right.intersectionRatio - left.intersectionRatio)[0];

        const match = items.find((item) => item.id === visible?.target.id);

        if (match) {
          setActiveId((current) => (current === match.id ? current : match.id));
        }
      },
      { rootMargin: "-40% 0px -45% 0px", threshold: [0, 0.2, 0.5] },
    );

    sections.forEach((section) => observer.observe(section));

    return () => observer.disconnect();
  }, [items]);

  useEffect(() => {
    if (!open) {
      return;
    }

    const background = [document.getElementById("main"), document.querySelector("footer")].filter(
      (element): element is HTMLElement => element instanceof HTMLElement,
    );
    background.forEach((element) => {
      element.inert = true;
    });

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        menuButtonRef.current?.focus();
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", onKeyDown);
    menuRef.current?.focus();

    return () => {
      background.forEach((element) => {
        element.inert = false;
      });
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  const closeMenu = () => setOpen(false);

  return (
    <header className="sticky top-0 z-40 border-b border-border/80 bg-background/80 backdrop-blur-md">
      <Container className="grid h-16 grid-cols-[auto_1fr_auto] items-center gap-3">
        <Logo brand={brand} src={logoSrc} href={homeHref} />
        <nav aria-label="Primary" className="hidden justify-center lg:flex">
          <ul className="flex items-center gap-1">
            {items.map((item) => (
              <li key={item.id}>
                <a
                  href={`/#${item.id}`}
                  aria-current={activeId === item.id ? "location" : undefined}
                  className={navLinkClass(activeId === item.id)}
                  onClick={() => setActiveId(item.id)}
                >
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <div className="flex items-center gap-2 justify-self-end">
          <a href="/builder" className={navLinkClass(false)}>
            Builder
          </a>
          <ThemeToggle />
          <button
            ref={menuButtonRef}
            type="button"
            className="inline-flex size-11 cursor-pointer items-center justify-center rounded-full border border-border bg-card text-foreground lg:hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            aria-expanded={open}
            aria-controls={menuId}
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpen((current) => !current)}
          >
            {open ? <X className="size-4" aria-hidden="true" /> : <Menu className="size-4" aria-hidden="true" />}
          </button>
        </div>
      </Container>
      {open ? (
        <nav
          ref={menuRef}
          id={menuId}
          tabIndex={-1}
          aria-label="Mobile"
          className="border-t border-border bg-background outline-none lg:hidden"
        >
          <Container className="py-3">
            <ul className="flex flex-col">
              <li>
                <a href="/builder" className={cn(navLinkClass(false), "w-full justify-start px-3 py-3")} onClick={closeMenu}>
                  Builder
                </a>
              </li>
              {items.map((item) => (
                <li key={item.id}>
                  <a
                    href={`/#${item.id}`}
                    aria-current={activeId === item.id ? "location" : undefined}
                    className={cn(navLinkClass(activeId === item.id), "w-full justify-start px-3 py-3")}
                    onClick={() => {
                      setActiveId(item.id);
                      closeMenu();
                    }}
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </Container>
        </nav>
      ) : null}
    </header>
  );
}

function navLinkClass(active: boolean): string {
  return cn(
    "inline-flex items-center rounded-full px-3 py-2 text-sm font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-background",
    active ? "bg-surface text-foreground" : "text-muted hover:bg-surface hover:text-foreground",
  );
}
