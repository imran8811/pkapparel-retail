"use client";

import { TextInput } from "@/components/forms/action-form";
import type { Address } from "@/lib/account/types";

/** The fields of a delivery address in Pakistan (inside an <ActionForm>; errors come back under the same names). */
export function AddressFields({ address }: { address?: Partial<Address> }) {
  return (
    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
      <TextInput label="Full name" name="name" required defaultValue={address?.name ?? ""} autoComplete="name" />
      <TextInput label="Mobile number" name="phone" type="tel" required defaultValue={address?.phone ?? ""} autoComplete="tel" placeholder="0300-1234567" hint="For the delivery." />
      <TextInput label="House and street" name="line1" required defaultValue={address?.line1 ?? ""} autoComplete="address-line1" fieldClassName="sm:col-span-2" placeholder="e.g. House 12, Street 5" />
      <TextInput label="Area" name="line2" defaultValue={address?.line2 ?? ""} autoComplete="address-line2" fieldClassName="sm:col-span-2" placeholder="e.g. DHA Phase 5, near the park" hint="Optional: the area or a landmark." />
      <TextInput label="City" name="city" required defaultValue={address?.city ?? ""} autoComplete="address-level2" />
      <TextInput label="Postal code" name="postal_code" defaultValue={address?.postal_code ?? ""} autoComplete="postal-code" inputMode="numeric" hint="Optional, 5 digits." />
    </div>
  );
}
