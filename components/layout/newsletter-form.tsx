"use client";

import { ActionForm, FormMessage, SubmitButton, useActionForm } from "@/components/forms/action-form";
import { subscribeNewsletter } from "@/lib/account/actions/newsletter";
import { cn } from "@/lib/utils";

/** The footer's newsletter sign-up (a confirmation email follows). */
export function NewsletterForm() {
  return (
    <ActionForm action={subscribeNewsletter} className="grid gap-3">
      <EmailRow />
      <FormMessage className="bg-white/10 text-cotton-50" />
    </ActionForm>
  );
}

function EmailRow() {
  const { state } = useActionForm();
  const error = state.fields?.email;
  return (
    <>
      <label htmlFor="newsletter-email" className="sr-only">
        Your email
      </label>
      <div className="flex gap-2">
        <input
          id="newsletter-email"
          name="email"
          type="email"
          autoComplete="email"
          required
          placeholder="Your email"
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? "newsletter-email-error" : undefined}
          className={cn(
            "h-11 w-full min-w-0 rounded-full border border-white/20 bg-white/10 px-4 text-sm text-white outline-none placeholder:text-cotton-50/50 focus-visible:border-white/60",
            error && "border-red-300",
          )}
        />
        <SubmitButton variant="inverse" className="shrink-0">
          Subscribe
        </SubmitButton>
      </div>
      {error ? (
        <p id="newsletter-email-error" className="text-sm text-red-200">
          {error}
        </p>
      ) : null}
    </>
  );
}
