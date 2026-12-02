"use server";

import { refresh, updateTag } from "next/cache";
import { adminApi } from "@/lib/admin/session";
import { errorState, optional, success, text, type FormState } from "@/lib/forms";

/**
 * A colour's stock: the pieces of each size (fields "qty_{size}"), as received, counted or damaged. Empty fields stay
 * as they are. The shop shows the change at once.
 */
export async function updateStock(colorId: number, _previous: FormState, form: FormData): Promise<FormState> {
  const quantities: Record<string, string> = {};
  for (const [key, value] of form.entries()) {
    if (key.startsWith("qty_") && typeof value === "string" && value.trim() !== "") quantities[key.slice("qty_".length)] = value.trim();
  }
  const reason = text(form, "reason");

  try {
    await adminApi(`/v1/admin/product-colors/${colorId}/stock`, { method: "POST", body: { reason, quantities, note: optional(form, "note") } });
  } catch (error) {
    const state = errorState(error);
    if (!state.fields) return state;
    // The API reports a size's problem on "quantities.{size}"; the form's field is "qty_{size}".
    const fields = Object.fromEntries(Object.entries(state.fields).map(([name, message]) => [name.replace(/^quantities\./, "qty_"), message]));
    return { ...state, fields };
  }
  updateTag("catalog");
  refresh();
  return success(reason === "counted" ? "Stock counted." : reason === "damaged" ? "Pieces taken out of stock." : "Stock added.");
}
