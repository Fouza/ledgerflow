import { useLayoutEffect, useRef, type ReactNode } from "react";
import { cn } from "@/lib/utils";

interface ModalDialogProps {
  onClose: () => void;
  className?: string;
  children: ReactNode;
  "aria-label"?: string;
  "aria-labelledby"?: string;
  /** Also close on a click outside. Leave off for forms, where it would lose typed text. */
  closeOnOutsideClick?: boolean;
}

/**
 * Native modal dialog. Render it to open it and unmount it to close it. The browser traps
 * focus, closes on Escape and returns focus to the control that opened it.
 * Mark the first control to focus with `data-autofocus`.
 */
export function ModalDialog({
  onClose,
  className,
  children,
  closeOnOutsideClick = false,
  ...labels
}: ModalDialogProps) {
  const ref = useRef<HTMLDialogElement>(null);

  useLayoutEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    dialog.showModal();
    dialog.querySelector<HTMLElement>("[data-autofocus]")?.focus();
    // Closing before the element leaves the page is what returns focus to the opener.
    return () => dialog.close();
  }, []);

  return (
    <dialog
      ref={ref}
      {...labels}
      className={cn("modal-dialog bg-card text-card-foreground", className)}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClose={onClose}
      // The content fills the dialog, so only a click on the backdrop targets the dialog itself.
      onClick={(event) => {
        if (closeOnOutsideClick && event.target === event.currentTarget) onClose();
      }}
    >
      {children}
    </dialog>
  );
}
