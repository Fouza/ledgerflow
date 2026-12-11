import { useId, type FormEvent, type ReactNode } from "react";
import { Loader2 } from "lucide-react";
import { ModalDialog } from "@/components/ModalDialog";
import { Button } from "@/components/ui/button";

interface FormDialogProps {
  title: string;
  submitLabel: string;
  isSaving: boolean;
  error: Error | null;
  onSubmit: (data: FormData) => void;
  onClose: () => void;
  children: ReactNode;
}

export function FormDialog({
  title,
  submitLabel,
  isSaving,
  error,
  onSubmit,
  onClose,
  children,
}: FormDialogProps) {
  const titleId = useId();

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!isSaving) onSubmit(new FormData(event.currentTarget));
  };

  return (
    <ModalDialog
      onClose={onClose}
      aria-labelledby={titleId}
      className="!m-auto w-[calc(100%-2rem)] max-w-md rounded-lg border shadow-lg"
    >
      <form onSubmit={handleSubmit} className="space-y-5 p-6">
        <h1 id={titleId} className="text-lg font-semibold">
          {title}
        </h1>
        {children}
        {error && (
          <p role="alert" className="text-sm text-destructive">
            {error.message}
          </p>
        )}
        <div className="flex justify-end gap-2">
          <Button type="button" variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" disabled={isSaving}>
            {isSaving && <Loader2 className="animate-spin" aria-hidden />}
            {submitLabel}
          </Button>
        </div>
      </form>
    </ModalDialog>
  );
}
