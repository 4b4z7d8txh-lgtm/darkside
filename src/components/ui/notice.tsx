import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/cn";

const TONES = {
  plain: "border-line bg-surface text-ink",
  brand: "border-brand bg-brand-soft text-ink",
  note: "border-note-line bg-note text-note-ink",
  care: "border-care-line bg-care text-care-ink",
} as const;

/** A boxed message. The title carries the meaning, so colour is never the only cue. */
export function Notice({
  tone = "note",
  title,
  children,
  className,
  headingLevel: Heading = "h2",
  ...props
}: Omit<ComponentProps<"div">, "title"> & {
  tone?: keyof typeof TONES;
  title?: ReactNode;
  headingLevel?: "h2" | "h3" | "h4" | "p";
}) {
  return (
    <div
      className={cn(
        "rounded-card border p-5 [&_.link]:text-current [&_p+p]:mt-3",
        TONES[tone],
        className,
      )}
      {...props}
    >
      {title ? <Heading className="mb-2 text-lg font-bold">{title}</Heading> : null}
      {children}
    </div>
  );
}
