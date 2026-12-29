import type { ComponentProps, ReactNode, Ref } from "react";
import { cn } from "@/lib/cn";

const WIDTHS = {
  narrow: "max-w-2xl",
  text: "max-w-3xl",
  wide: "max-w-6xl",
} as const;

export function Container({
  width = "wide",
  className,
  ...props
}: ComponentProps<"div"> & { width?: keyof typeof WIDTHS }) {
  return (
    <div className={cn("mx-auto w-full px-4 sm:px-6 lg:px-8", WIDTHS[width], className)} {...props} />
  );
}

export function PageHeader({
  title,
  intro,
  headingRef,
  children,
}: {
  title: ReactNode;
  intro?: ReactNode;
  /** For pages that move the focus to their heading after something changed. */
  headingRef?: Ref<HTMLHeadingElement>;
  children?: ReactNode;
}) {
  return (
    <header className="mb-8 sm:mb-10">
      <h1
        ref={headingRef}
        tabIndex={headingRef ? -1 : undefined}
        className="text-3xl font-bold tracking-tight sm:text-4xl"
      >
        {title}
      </h1>
      {intro ? <p className="prose-measure mt-3 text-lg text-muted">{intro}</p> : null}
      {children}
    </header>
  );
}

/** Placeholder shown while the browser reads saved data. */
export function LoadingBlock({ label }: { label: string }) {
  return (
    <div
      role="status"
      className="rounded-card border border-line bg-surface p-6 text-muted noscript:hidden"
    >
      {label}
    </div>
  );
}
