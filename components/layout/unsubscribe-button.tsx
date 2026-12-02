"use client";

import { useState, useTransition } from "react";
import { CircleCheck, LoaderCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { unsubscribeNewsletter } from "@/lib/account/actions/newsletter";
import type { FormState } from "@/lib/form-state";

export function UnsubscribeButton({ token }: { token: string }) {
  const [result, setResult] = useState<FormState | null>(null);
  const [pending, startTransition] = useTransition();

  if (result?.status === "success") {
    return (
      <p role="status" className="mt-6 flex items-center justify-center gap-2 font-medium text-emerald-700">
        <CircleCheck aria-hidden className="size-5" /> {result.message}
      </p>
    );
  }
  return (
    <div className="mt-6 grid justify-items-center gap-3">
      <Button type="button" disabled={pending || token === ""} onClick={() => startTransition(async () => setResult(await unsubscribeNewsletter(token)))}>
        {pending ? <LoaderCircle className="animate-spin" /> : null} Unsubscribe
      </Button>
      {result?.message ? (
        <p role="alert" className="text-sm text-destructive">
          {result.message}
        </p>
      ) : token === "" ? (
        <p className="text-sm text-muted-foreground">This link is not complete.</p>
      ) : null}
    </div>
  );
}
