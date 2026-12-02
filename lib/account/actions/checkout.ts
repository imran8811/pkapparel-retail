"use server";

import { updateTag } from "next/cache";
import { unstable_rethrow } from "next/navigation";
import { apiWithMeta, ApiError } from "@/lib/api";
import { clientIp, guestCartToken, sessionToken, setUiState } from "@/lib/account/session";
import { checked, errorState, failure, optional, text, type FormState } from "@/lib/forms";

/**
 * Places the cart as an order, cash on delivery. A customer picks a saved address (address_id) or enters one; a guest
 * enters one and an email address. The order's page opens next, with the key from its email link.
 */
export async function placeOrder(_previous: FormState, form: FormData): Promise<FormState> {
  const token = await sessionToken();
  const cartToken = token ? undefined : await guestCartToken();
  const addressId = text(form, "address_id");
  const body = {
    ...(addressId && addressId !== "new"
      ? { address_id: Number(addressId) }
      : {
          name: text(form, "name"),
          phone: text(form, "phone"),
          line1: text(form, "line1"),
          line2: optional(form, "line2"),
          city: text(form, "city"),
          postal_code: optional(form, "postal_code"),
          save_address: checked(form, "save_address"),
        }),
    email: optional(form, "email"),
    note: optional(form, "note"),
  };

  let placed: { order_no: string; key: string };
  try {
    placed = (
      await apiWithMeta<{ order_no: string; key: string }>("/v1/checkout", {
        method: "POST",
        body,
        token,
        clientIp: await clientIp(),
        headers: cartToken ? { "X-Cart-Token": cartToken } : undefined,
      })
    ).data;
  } catch (error) {
    unstable_rethrow(error);
    if (error instanceof ApiError && error.status === 409) return failure(error.message);
    if (error instanceof ApiError && error.status === 429) return failure("Several orders were placed from your network in the last hour. Please try again later, or contact us.");
    if (error instanceof ApiError && error.status === 401) return failure("Your session has ended. Please log in again.");
    return errorState(error);
  }

  // The order took pieces out of stock: the shop's pages show it at once.
  updateTag("catalog");
  await setUiState({ signedIn: Boolean(token), cartCount: 0 });
  return { status: "success", redirectTo: `/orders/${placed.order_no}?key=${placed.key}&placed=1` };
}
