"use client";

import { AdminForm, FormError, SubmitButton, TextField } from "@/components/admin/form";
import { Panel } from "@/components/admin/page-parts";
import { saveSettings } from "@/lib/admin/actions/settings";
import type { AdminSettings } from "@/lib/admin/types";

/** One form per group. Each is keyed by its saved values, so it shows fresh data after a save. */
export function SettingsForms({ settings }: { settings: AdminSettings }) {
  const { company, contact, delivery } = settings;

  return (
    <div className="grid gap-6">
      <Panel title="Delivery" description="Added to every order. Customers see it in the cart and at checkout.">
        <AdminForm key={JSON.stringify(delivery)} action={saveSettings.bind(null, "delivery")} className="grid gap-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <TextField label="Delivery charge (Rs)" name="fee" inputMode="numeric" defaultValue={String((delivery?.fee_paisa ?? 0) / 100)} hint="0 for free delivery on every order." />
            <TextField
              label="Free delivery from (Rs)"
              name="free_over"
              inputMode="numeric"
              defaultValue={delivery?.free_over_paisa ? String(delivery.free_over_paisa / 100) : ""}
              placeholder="Never"
              hint="Orders of at least this much (after a discount code) have free delivery. Empty: never."
            />
          </div>
          <SaveRow />
        </AdminForm>
      </Panel>

      <Panel title="Contact" description="How customers reach the shop.">
        <AdminForm key={JSON.stringify(contact)} action={saveSettings.bind(null, "contact")} className="grid gap-4">
          <div className="grid gap-4 sm:grid-cols-3">
            <TextField label="Phone" name="phone" type="tel" defaultValue={contact.phone ?? ""} placeholder="0300-1234567" />
            <TextField
              label="WhatsApp number"
              name="whatsapp"
              type="tel"
              defaultValue={contact.whatsapp ?? ""}
              placeholder="923001234567"
              hint="Optional. With the country code, e.g. 923001234567."
            />
            <TextField label="Email" name="email" type="email" defaultValue={contact.email ?? ""} />
          </div>
          <SaveRow />
        </AdminForm>
      </Panel>

      <Panel title="Company" description="For invoices and the shop's pages.">
        <AdminForm key={JSON.stringify(company)} action={saveSettings.bind(null, "company")} className="grid gap-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <TextField label="Company name" name="name" defaultValue={company.name} />
            <TextField label="Legal name" name="legal_name" defaultValue={company.legal_name ?? ""} placeholder="As registered" hint="Optional." />
            <TextField label="Address" name="address" defaultValue={company.address ?? ""} fieldClassName="sm:col-span-2" />
            <TextField label="City" name="city" defaultValue={company.city} />
            <TextField label="Post code" name="postal_code" defaultValue={company.postal_code ?? ""} hint="Optional." />
          </div>
          <SaveRow />
        </AdminForm>
      </Panel>
    </div>
  );
}

function SaveRow() {
  return (
    <div className="flex flex-wrap items-center gap-3 border-t pt-4">
      <SubmitButton size="sm">Save</SubmitButton>
      <FormError className="flex-1" />
    </div>
  );
}
