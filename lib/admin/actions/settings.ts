"use server";

import { refresh, updateTag } from "next/cache";
import { adminApi } from "@/lib/admin/session";
import { errorState, failure, number, optional, success, text, type FormState } from "@/lib/forms";

const GROUPS = ["company", "contact", "delivery", "newsletter"] as const;
type Group = (typeof GROUPS)[number];

function bodyFor(group: Group, form: FormData): Record<string, unknown> {
  switch (group) {
    case "company":
      return {
        name: text(form, "name"),
        legal_name: optional(form, "legal_name"),
        address: optional(form, "address"),
        city: text(form, "city"),
        postal_code: optional(form, "postal_code"),
      };
    case "contact":
      return { phone: text(form, "phone"), whatsapp: optional(form, "whatsapp"), email: text(form, "email") };
    case "delivery": {
      // Typed in whole rupees, kept in paisa.
      const fee = number(form, "fee");
      const over = number(form, "free_over");
      return { fee_paisa: fee === null || !Number.isInteger(fee) ? fee : fee * 100, free_over_paisa: over === null ? null : over * 100 };
    }
    case "newsletter":
      return { per_hour: number(form, "per_hour") };
  }
}

export async function saveSettings(group: string, _previous: FormState, form: FormData): Promise<FormState> {
  if (!(GROUPS as readonly string[]).includes(group)) return failure("Unknown settings.");

  if (group === "delivery") {
    const fee = number(form, "fee");
    if (fee === null || !Number.isInteger(fee) || fee < 0) return failure("Please check the highlighted fields.", { fee: "Enter the charge in whole rupees, e.g. 150, or 0 for free delivery." });
    const over = number(form, "free_over");
    if (over !== null && (!Number.isInteger(over) || over < 1)) return failure("Please check the highlighted fields.", { free_over: "Enter the amount in whole rupees, e.g. 3000, or leave it empty." });
  }
  if (group === "newsletter") {
    const perHour = number(form, "per_hour");
    if (perHour === null || !Number.isInteger(perHour) || perHour < 1) return failure("Please check the highlighted fields.", { per_hour: "Enter a whole number of emails, e.g. 100." });
  }
  try {
    await adminApi(`/v1/admin/settings/${group}`, { method: "PUT", body: bodyFor(group as Group, form) });
  } catch (error) {
    const state = errorState(error);
    if (state.fields?.fee_paisa) state.fields.fee = state.fields.fee_paisa;
    if (state.fields?.free_over_paisa) state.fields.free_over = state.fields.free_over_paisa;
    return state;
  }
  // The shop's footer shows the contact details, its product pages the free delivery amount; the cart and checkout
  // ask for the delivery charge each time.
  updateTag("site");
  refresh();
  return success("Saved.");
}
