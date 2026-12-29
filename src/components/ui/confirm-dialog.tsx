"use client";

import { useId, useRef, type ReactNode } from "react";
import { Button, type ButtonVariant } from "./button";

/**
 * A button that asks before it does something that can't be undone. The native dialog keeps
 * focus inside, closes on Escape and hands focus back to the button.
 */
export function ConfirmDialog({
  trigger,
  triggerLabel,
  triggerVariant = "secondary",
  triggerClassName,
  title,
  body,
  confirm,
  confirmVariant = "danger",
  cancel,
  onConfirm,
}: {
  trigger: ReactNode;
  /** A fuller name for screen readers when several of these share a page. */
  triggerLabel?: string;
  triggerVariant?: ButtonVariant;
  triggerClassName?: string;
  title: string;
  body: ReactNode;
  confirm: string;
  confirmVariant?: ButtonVariant;
  cancel: string;
  onConfirm: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const id = useId();
  return (
    <>
      <Button
        variant={triggerVariant}
        className={triggerClassName}
        aria-label={triggerLabel}
        onClick={() => dialog.current?.showModal()}
      >
        {trigger}
      </Button>
      <dialog
        ref={dialog}
        aria-labelledby={`${id}-title`}
        aria-describedby={`${id}-body`}
        className="m-auto w-[min(28rem,calc(100vw-2rem))] rounded-card border border-line bg-surface p-6 text-ink backdrop:bg-black/50"
      >
        <h2 id={`${id}-title`} className="text-xl font-bold">
          {title}
        </h2>
        <div id={`${id}-body`} className="mt-2">
          {body}
        </div>
        <div className="mt-6 flex flex-wrap gap-3">
          <Button variant="secondary" onClick={() => dialog.current?.close()}>
            {cancel}
          </Button>
          <Button
            variant={confirmVariant}
            onClick={() => {
              dialog.current?.close();
              onConfirm();
            }}
          >
            {confirm}
          </Button>
        </div>
      </dialog>
    </>
  );
}
