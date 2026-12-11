import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { FormDialog } from "@/components/FormDialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useCreateCompany } from "../hooks/useCreateCompany";

export function AddCompanyDialog({ onClose }: { onClose: () => void }) {
  const navigate = useNavigate();
  const { mutate, isPending, error } = useCreateCompany();

  const save = (data: FormData) =>
    mutate(String(data.get("name")), {
      onSuccess: (company) => {
        toast.success(`${company.name} added`);
        navigate(`/entities/${company.id}`);
      },
    });

  return (
    <FormDialog
      title="Add a company"
      submitLabel="Add company"
      isSaving={isPending}
      error={error}
      onSubmit={save}
      onClose={onClose}
    >
      <div className="space-y-2">
        <Label htmlFor="company-name">Company name</Label>
        <Input
          id="company-name"
          name="name"
          data-autofocus
          required
          maxLength={80}
          pattern=".*\S.*"
          title="Enter a company name"
          autoComplete="off"
        />
      </div>
    </FormDialog>
  );
}
