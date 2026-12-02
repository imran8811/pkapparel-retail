"use server";

import { refresh, updateTag } from "next/cache";
import { api } from "@/lib/api";
import { clientIp, customerApi } from "@/lib/account/session";
import { errorState, failure, success, text, type FormState } from "@/lib/forms";

/*
 * What customers can do with an order: cancel it until it is packed, and ask to return pieces within 7 days of
 * delivery. On a guest's page the order is opened with the key from its email links; on the account's page, as the
 * logged-in customer. The API checks both.
 */

async function send(orderNo: string, key: string | null, action: "cancel" | "returns", body: Record<string, unknown>): Promise<void> {
  const no = encodeURIComponent(orderNo);
  if (key) {
    await api(`/v1/orders/${no}/${action}`, { method: "POST", body: { ...body, key }, clientIp: await clientIp() });
  } else {
    await customerApi(`/v1/account/orders/${no}/${action}`, { method: "POST", body });
  }
}

export async function cancelOrder(orderNo: string, key: string | null): Promise<FormState> {
  try {
    await send(orderNo, key, "cancel", {});
  } catch (error) {
    return errorState(error);
  }
  // Its pieces are back in stock: the shop's pages show it at once.
  updateTag("catalog");
  refresh();
  return success("Your order is cancelled.");
}

/** Form fields: qty-{order item id} (pieces to return), reason, refund_method, refund_account, refund_name. */
export async function requestReturn(orderNo: string, key: string | null, _previous: FormState, form: FormData): Promise<FormState> {
  const items = [...form.entries()]
    .filter(([name]) => name.startsWith("qty-"))
    .map(([name, value]) => ({ id: Number(name.slice(4)), quantity: Number(value) }))
    .filter((item) => Number.isInteger(item.id) && Number.isInteger(item.quantity) && item.quantity > 0);
  if (items.length === 0) return failure("Please check the highlighted fields.", { items: "Choose the pieces you want to return." });

  try {
    await send(orderNo, key, "returns", {
      items,
      reason: text(form, "reason"),
      refund_method: text(form, "refund_method"),
      refund_account: text(form, "refund_account"),
      refund_name: text(form, "refund_name"),
    });
  } catch (error) {
    return errorState(error);
  }
  refresh();
  return success("We received your request and will email you how to send the pieces back.");
}
