"use client";

import { useTransition } from "react";
import { EyeIcon, EyeOffIcon, Loader2Icon } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { setReviewStatus } from "@/lib/admin/actions/marketing";

/** Hides a review from the product's page (owner decision 2026-12-02: shown at once, staff can hide), or shows it again. */
export function ReviewStatusButton({ id, status }: { id: number; status: "visible" | "hidden" }) {
  const [pending, startTransition] = useTransition();
  const hide = status === "visible";

  return (
    <Button
      type="button"
      size="xs"
      variant={hide ? "ghost" : "outline"}
      disabled={pending}
      onClick={() =>
        startTransition(async () => {
          const result = await setReviewStatus(id, hide ? "hidden" : "visible");
          if (result.status === "success") toast.success(result.message);
          else toast.error(result.message ?? "Something went wrong. Please try again.");
        })
      }
    >
      {pending ? <Loader2Icon className="animate-spin" /> : hide ? <EyeOffIcon /> : <EyeIcon />}
      {hide ? "Hide" : "Show again"}
    </Button>
  );
}
