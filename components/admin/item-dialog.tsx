"use client";

import { useState, type ReactNode } from "react";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { AdminForm, FormError, SubmitButton } from "@/components/admin/form";
import type { FormState } from "@/lib/form-state";

/** A button that opens a form in a dialog; the dialog closes once the save succeeds. */
export function ItemDialog({
  title,
  description,
  trigger,
  action,
  submitLabel = "Save",
  destructive = false,
  children,
}: {
  title: string;
  description?: string;
  trigger: ReactNode;
  action: (previous: FormState, form: FormData) => Promise<FormState>;
  submitLabel?: string;
  /** The submit button warns: the step cannot be undone (e.g. cancelling an order). */
  destructive?: boolean;
  children?: ReactNode;
}) {
  const [open, setOpen] = useState(false);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent className="max-h-[92svh] overflow-y-auto sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          {description ? <DialogDescription>{description}</DialogDescription> : null}
        </DialogHeader>
        <AdminForm action={action} onSuccess={() => setOpen(false)} className="grid gap-4">
          {children}
          <FormError />
          <DialogFooter>
            <SubmitButton variant={destructive ? "destructive" : "default"}>{submitLabel}</SubmitButton>
          </DialogFooter>
        </AdminForm>
      </DialogContent>
    </Dialog>
  );
}
