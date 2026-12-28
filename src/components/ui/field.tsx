import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/cn";

const CHOICE =
  "flex cursor-pointer items-start gap-3 rounded-control border bg-surface p-4 transition-colors hover:bg-sunken has-checked:border-brand has-checked:bg-brand-soft has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-brand";

/** Checkbox or radio button with the whole box as its label. */
export function Choice({
  type,
  label,
  hint,
  invalid = false,
  className,
  ...props
}: Omit<ComponentProps<"input">, "type"> & {
  type: "checkbox" | "radio";
  label: ReactNode;
  hint?: ReactNode;
  invalid?: boolean;
}) {
  return (
    <label className={cn(CHOICE, invalid ? "border-danger" : "border-control", className)}>
      <input
        type={type}
        className="mt-1 size-5 shrink-0 accent-brand outline-none"
        aria-invalid={invalid || undefined}
        {...props}
      />
      <span>
        <span className="font-semibold">{label}</span>
        {hint ? <span className="mt-0.5 block text-muted">{hint}</span> : null}
      </span>
    </label>
  );
}

const TEXT_CONTROL =
  "w-full rounded-control border border-control bg-surface px-3 py-2.5 text-ink placeholder:text-muted aria-invalid:border-danger";

export function TextArea({ className, rows = 4, ...props }: ComponentProps<"textarea">) {
  return <textarea rows={rows} className={cn(TEXT_CONTROL, "resize-y", className)} {...props} />;
}

export function TextInput({ className, ...props }: ComponentProps<"input">) {
  return <input className={cn(TEXT_CONTROL, "min-h-11", className)} {...props} />;
}

export function Select({ className, ...props }: ComponentProps<"select">) {
  return <select className={cn(TEXT_CONTROL, "min-h-11", className)} {...props} />;
}

export function FieldError({ id, children }: { id: string; children: ReactNode }) {
  if (!children) return null;
  return (
    <p id={id} className="mt-2 font-semibold text-danger">
      {children}
    </p>
  );
}
