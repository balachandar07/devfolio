import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from "react";
import { externalLinkProps } from "@/lib/links";
import { cn } from "@/lib/utils";

const buttonBase =
  "inline-flex min-h-11 max-w-full cursor-pointer items-center justify-center gap-2 rounded-full px-5 text-sm font-semibold tracking-tight transition duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:pointer-events-none disabled:opacity-60 motion-safe:active:scale-[0.98]";

export const primaryButtonClass = `${buttonBase} bg-accent text-accent-foreground shadow-card hover:bg-accent-hover`;

export const secondaryButtonClass = `${buttonBase} border border-border bg-card text-foreground hover:border-accent/40 hover:bg-surface`;

type SharedProps = {
  children: ReactNode;
  className?: string;
};

type LinkButtonProps = SharedProps &
  Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "children" | "className" | "href" | "target" | "rel" | "download"> & {
    href: string;
    download?: boolean;
  };

type NativeButtonProps = SharedProps &
  Omit<ButtonHTMLAttributes<HTMLButtonElement>, "children" | "className"> & {
    href?: undefined;
  };

export type ButtonComponentProps = LinkButtonProps | NativeButtonProps;

export function renderButton(variantClass: string, props: ButtonComponentProps) {
  if (props.href !== undefined) {
    const { href, children, className, download, ...rest } = props;

    return (
      <a
        href={href}
        className={cn(variantClass, className)}
        download={download ? true : undefined}
        {...externalLinkProps(href)}
        {...rest}
      >
        {children}
      </a>
    );
  }

  const { children, className, type = "button", ...rest } = props;

  return (
    <button type={type} className={cn(variantClass, className)} {...rest}>
      {children}
    </button>
  );
}
