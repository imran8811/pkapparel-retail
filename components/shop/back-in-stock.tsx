"use client";

import { useState, useTransition } from "react";
import { BellRing, CircleCheck, LoaderCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { fieldClass } from "@/components/forms/styles";
import { requestStockAlert } from "@/lib/account/actions/stock-alerts";
import { cn } from "@/lib/utils";

/** For a sold-out size: leave an email address, and get one email when it is back in stock. */
export function BackInStock({ product, color, colorName, size }: { product: string; color: string; colorName: string; size: string }) {
  const [email, setEmail] = useState("");
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  if (done) {
    return (
      <p role="status" className="flex items-start gap-2 rounded-2xl bg-emerald-50 px-4 py-3 text-sm text-emerald-900">
        <CircleCheck aria-hidden className="mt-0.5 size-4 shrink-0" /> We will email {email} once {colorName} in size {size} is back in stock.
      </p>
    );
  }

  return (
    <form
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        startTransition(async () => {
          const result = await requestStockAlert(product, color, size, email);
          if (result.ok) setDone(true);
          else setError(result.message);
        });
      }}
      className="grid gap-3 rounded-2xl border border-dashed border-border bg-cotton-50 p-4"
    >
      <label htmlFor="stock-alert-email" className="flex items-center gap-2 text-sm font-medium">
        <BellRing aria-hidden className="size-4 text-denim-600" /> {colorName} in size {size} is sold out. Email me when it is back:
      </label>
      <div className="flex gap-2">
        <input
          id="stock-alert-email"
          type="email"
          autoComplete="email"
          required
          value={email}
          onChange={(event) => {
            setEmail(event.target.value);
            setError(null);
          }}
          placeholder="Your email"
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? "stock-alert-error" : undefined}
          className={cn(fieldClass, "flex-1")}
        />
        <Button type="submit" variant="outline" disabled={pending || email.trim() === ""}>
          {pending ? <LoaderCircle className="animate-spin" /> : null} Notify me
        </Button>
      </div>
      {error ? (
        <p id="stock-alert-error" className="text-sm text-destructive">
          {error}
        </p>
      ) : null}
    </form>
  );
}
