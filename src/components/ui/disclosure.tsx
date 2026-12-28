import { ChevronDown } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

/** Extra detail that stays out of the way until someone asks for it. Works without scripts. */
export function Disclosure({
  summary,
  children,
  className,
  defaultOpen,
}: {
  summary: ReactNode;
  children: ReactNode;
  className?: string;
  defaultOpen?: boolean;
}) {
  return (
    <details className={cn("group", className)} open={defaultOpen}>
      <summary className="flex min-h-11 cursor-pointer list-none items-center gap-2 py-2 font-semibold text-brand [&::-webkit-details-marker]:hidden">
        <ChevronDown
          aria-hidden="true"
          className="size-5 shrink-0 -rotate-90 transition-transform duration-150 group-open:rotate-0"
        />
        <span className="underline decoration-1 underline-offset-4 group-hover:decoration-2">
          {summary}
        </span>
      </summary>
      <div className="pb-3 pl-7">{children}</div>
    </details>
  );
}
