"use client";

import { useRef } from "react";
import { ActionForm, FormMessage, SubmitButton, TextInput } from "@/components/forms/action-form";
import { panelClass } from "@/components/forms/styles";
import { changePassword, updateProfile } from "@/lib/account/actions/profile";
import type { Customer } from "@/lib/account/types";

export function ProfileForm({ customer }: { customer: Customer }) {
  return (
    <section aria-labelledby="profile" className={panelClass}>
      <h2 id="profile" className="text-lg font-semibold">
        Your details
      </h2>
      <ActionForm action={updateProfile} className="mt-6 grid grid-cols-1 gap-5">
        <TextInput label="Your name" name="name" required defaultValue={customer.name} autoComplete="name" />
        <TextInput label="Email" name="email" type="email" required defaultValue={customer.email} autoComplete="email" hint="A new address is confirmed again by email." />
        <TextInput label="Current password" name="current_password" type="password" autoComplete="current-password" hint="Only needed when you change your email address." />
        <FormMessage />
        <div className="flex justify-end">
          <SubmitButton pendingLabel="Saving…">Save changes</SubmitButton>
        </div>
      </ActionForm>
    </section>
  );
}

export function PasswordForm() {
  const form = useRef<HTMLFormElement>(null);
  return (
    <section aria-labelledby="password" className={panelClass}>
      <h2 id="password" className="text-lg font-semibold">
        Password
      </h2>
      <p className="mt-1 text-sm text-muted-foreground">Changing it logs you out on your other devices.</p>
      <ActionForm ref={form} action={changePassword} onSuccess={() => form.current?.reset()} className="mt-6 grid grid-cols-1 gap-5">
        <TextInput label="Current password" name="current_password" type="password" required autoComplete="current-password" />
        <TextInput label="New password" name="password" type="password" required autoComplete="new-password" hint="At least 8 characters." />
        <TextInput label="Repeat the new password" name="password_confirmation" type="password" required autoComplete="new-password" />
        <FormMessage />
        <div className="flex justify-end">
          <SubmitButton pendingLabel="Saving…">Change password</SubmitButton>
        </div>
      </ActionForm>
    </section>
  );
}
