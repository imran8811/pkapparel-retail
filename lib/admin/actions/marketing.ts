"use server";

import { refresh, updateTag } from "next/cache";
import { adminApi } from "@/lib/admin/session";
import { checked, errorState, failure, number, optional, success, text, type FormState } from "@/lib/forms";

/*
 * Marketing (owner decisions 2026-12-02, question 22): discount codes, reviews, newsletters and the home page's
 * banners. Amounts are typed in whole rupees and sent in paisa.
 */

/** The API's field names → the form's. */
function renameFields(state: FormState, names: Record<string, string>): FormState {
  if (!state.fields) return state;
  return { ...state, fields: Object.fromEntries(Object.entries(state.fields).map(([name, message]) => [names[name] ?? name, message])) };
}

function rupeesField(form: FormData, name: string): number | null | "invalid" {
  const value = number(form, name);
  if (value === null) return null;
  return Number.isInteger(value) && value >= 0 ? value * 100 : "invalid";
}

/* ----- Discount codes ----- */

export async function saveDiscountCode(_previous: FormState, form: FormData): Promise<FormState> {
  const id = number(form, "id");
  const kind = text(form, "kind");
  const minimum = rupeesField(form, "min_subtotal");
  const fields: Record<string, string> = {};
  let value: number | null = 0;
  if (kind === "percent") {
    value = number(form, "percent");
    if (value === null || !Number.isInteger(value)) fields.percent = "Enter a whole percentage from 1 to 90.";
  } else if (kind === "amount") {
    const amount = rupeesField(form, "amount");
    if (amount === null || amount === "invalid") fields.amount = "Enter the amount in whole rupees, e.g. 500.";
    else value = amount;
  }
  if (minimum === "invalid") fields.min_subtotal = "Enter the amount in whole rupees, e.g. 3000, or leave it empty.";
  const maxUses = number(form, "max_uses");
  if (maxUses !== null && (!Number.isInteger(maxUses) || maxUses < 1)) fields.max_uses = "Enter a whole number, or leave it empty for no limit.";
  if (Object.keys(fields).length > 0) return failure("Please check the highlighted fields.", fields);

  const body = {
    code: text(form, "code"),
    kind,
    value,
    min_subtotal_paisa: minimum,
    starts_on: optional(form, "starts_on"),
    ends_on: optional(form, "ends_on"),
    max_uses: maxUses,
    once_per_customer: checked(form, "once_per_customer"),
    applies_to_sale: checked(form, "applies_to_sale"),
    is_active: checked(form, "is_active"),
    note: optional(form, "note"),
  };
  try {
    await adminApi(id ? `/v1/admin/discount-codes/${id}` : "/v1/admin/discount-codes", { method: id ? "PUT" : "POST", body });
  } catch (error) {
    return renameFields(errorState(error), { value: kind === "amount" ? "amount" : "percent", min_subtotal_paisa: "min_subtotal" });
  }
  refresh();
  return success(id ? "Code saved." : "Code created. Customers can type it in their cart.");
}

export async function deleteDiscountCode(id: number): Promise<FormState> {
  try {
    await adminApi(`/v1/admin/discount-codes/${id}`, { method: "DELETE" });
  } catch (error) {
    return errorState(error);
  }
  refresh();
  return success("Code deleted.");
}

/* ----- Reviews ----- */

/** Hides a review from the product's page, or shows it again. */
export async function setReviewStatus(id: number, status: "visible" | "hidden"): Promise<FormState> {
  if (status !== "visible" && status !== "hidden") return failure("Unknown status.");
  try {
    await adminApi(`/v1/admin/reviews/${id}`, { method: "PUT", body: { status } });
  } catch (error) {
    return errorState(error);
  }
  updateTag("catalog");
  refresh();
  return success(status === "hidden" ? "Review hidden from the shop." : "Review shown in the shop again.");
}

/* ----- Newsletters ----- */

export async function saveNewsletter(_previous: FormState, form: FormData): Promise<FormState> {
  const id = number(form, "id");
  const body = { subject: text(form, "subject"), body: text(form, "body"), button_label: optional(form, "button_label"), button_url: optional(form, "button_url") };
  try {
    await adminApi(id ? `/v1/admin/newsletters/${id}` : "/v1/admin/newsletters", { method: id ? "PUT" : "POST", body });
  } catch (error) {
    return errorState(error);
  }
  refresh();
  return success(id ? "Draft saved." : "Draft saved. Send yourself a test, then send it.");
}

export async function deleteNewsletter(id: number): Promise<FormState> {
  try {
    await adminApi(`/v1/admin/newsletters/${id}`, { method: "DELETE" });
  } catch (error) {
    return errorState(error);
  }
  refresh();
  return success("Draft deleted.");
}

export async function sendTestNewsletter(id: number): Promise<FormState> {
  try {
    const { email } = await adminApi<{ email: string }>(`/v1/admin/newsletters/${id}/test`, { method: "POST", body: {} });
    return success(`Test sent to ${email}.`);
  } catch (error) {
    return errorState(error);
  }
}

export async function sendNewsletter(id: number): Promise<FormState> {
  try {
    const { recipients } = await adminApi<{ recipients: number }>(`/v1/admin/newsletters/${id}/send`, { method: "POST", body: {} });
    refresh();
    return success(recipients > 0 ? `Sending to ${recipients} ${recipients === 1 ? "subscriber" : "subscribers"}, in hourly batches.` : "There are no subscribers yet: nothing was sent.");
  } catch (error) {
    return errorState(error);
  }
}

/* ----- Banners ----- */

export async function saveBanner(_previous: FormState, form: FormData): Promise<FormState> {
  const id = number(form, "id");
  const position = number(form, "position");
  if (position !== null && !Number.isInteger(position)) return failure("Please check the highlighted fields.", { position: "Enter a whole number." });
  const body = {
    image: text(form, "image"),
    title: text(form, "title"),
    text: optional(form, "text"),
    button_label: optional(form, "button_label"),
    link: optional(form, "link"),
    position,
    is_active: checked(form, "is_active"),
  };
  try {
    await adminApi(id ? `/v1/admin/banners/${id}` : "/v1/admin/banners", { method: id ? "PUT" : "POST", body });
  } catch (error) {
    return errorState(error);
  }
  // The home page shows the banners.
  updateTag("banners");
  refresh();
  return success(id ? "Banner saved." : "Banner added to the home page.");
}

export async function deleteBanner(id: number): Promise<FormState> {
  try {
    await adminApi(`/v1/admin/banners/${id}`, { method: "DELETE" });
  } catch (error) {
    return errorState(error);
  }
  updateTag("banners");
  refresh();
  return success("Banner deleted.");
}
