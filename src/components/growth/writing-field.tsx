import { useId, type ReactNode, type Ref } from "react";
import { WritingSupport } from "@/components/support/writing-support";
import { FieldError, TextArea } from "@/components/ui/field";
import { MAX_TEXT } from "@/lib/store/schema";

/** A labelled text box that grows with what's written in it, where the browser can do that. */
export function WritingField({
  label,
  hint,
  error,
  value,
  onChange,
  rows = 2,
  disabled,
  ref,
}: {
  label: ReactNode;
  hint?: ReactNode;
  error?: string | false;
  value: string;
  onChange: (text: string) => void;
  rows?: number;
  disabled?: boolean;
  ref?: Ref<HTMLTextAreaElement>;
}) {
  const id = useId();
  const described = [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(" ");
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block font-semibold">
        {label}
      </label>
      {hint ? (
        <p id={`${id}-hint`} className="mb-1.5 text-muted">
          {hint}
        </p>
      ) : null}
      <TextArea
        ref={ref}
        id={id}
        rows={rows}
        maxLength={MAX_TEXT}
        value={value}
        disabled={disabled}
        aria-describedby={described || undefined}
        aria-invalid={Boolean(error) || undefined}
        onChange={(event) => onChange(event.target.value)}
        className="field-sizing-content"
        // A box that grows with its text ignores "rows", so say how small it may get.
        style={{ minHeight: `calc(${rows}lh + 1.375rem)` }}
      />
      {error ? <FieldError id={`${id}-error`}>{error}</FieldError> : null}
      <WritingSupport text={value} />
    </div>
  );
}
