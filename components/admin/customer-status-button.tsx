"use client";

import { useState, useTransition } from "react";
import { Loader2Icon } from "lucide-react";
import { toast } from "sonner";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { setCustomerStatus } from "@/lib/admin/actions/orders";
import type { AdminCustomer } from "@/lib/admin/types";

/** Blocks a customer account (it is logged out at once and cannot log in) or unblocks it, after a confirmation. */
export function CustomerStatusButton({ customer }: { customer: Pick<AdminCustomer, "id" | "name" | "email" | "status"> }) {
  const [open, setOpen] = useState(false);
  const [pending, startTransition] = useTransition();
  const block = customer.status === "active";

  return (
    <AlertDialog open={open} onOpenChange={setOpen}>
      <AlertDialogTrigger asChild>
        <Button size="xs" variant={block ? "ghost" : "outline"} className={block ? "text-destructive hover:bg-destructive/10" : undefined}>
          {block ? "Block" : "Unblock"}
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>
            {block ? "Block" : "Unblock"} {customer.name}?
          </AlertDialogTitle>
          <AlertDialogDescription>
            {block
              ? `${customer.email} is logged out everywhere and can no longer log in. Their orders are kept.`
              : `${customer.email} can log in again.`}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={pending}>Cancel</AlertDialogCancel>
          <Button
            type="button"
            variant={block ? "destructive" : "default"}
            disabled={pending}
            onClick={() =>
              startTransition(async () => {
                const result = await setCustomerStatus(customer.id, block ? "blocked" : "active");
                if (result.status === "success") {
                  setOpen(false);
                  toast.success(result.message);
                } else {
                  toast.error(result.message ?? "Something went wrong. Please try again.");
                }
              })
            }
          >
            {pending ? <Loader2Icon className="animate-spin" /> : null}
            {block ? "Block account" : "Unblock account"}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
