"use server";

import { refresh, updateTag } from "next/cache";
import { adminApi } from "@/lib/admin/session";
import { errorState, failure, number, optional, success, text, type FormState } from "@/lib/forms";

/* Order handling for staff: an order's next step, notes in its history, the steps of returns, blocking customers. */

const STEP_MESSAGES = {
  packed: "Marked as packed.",
  shipped: "Marked as shipped. The customer was emailed.",
  delivered: "Marked as delivered. The customer was emailed.",
  undelivered: "Marked as not delivered. Its pieces are back in stock.",
  cancelled: "Order cancelled. Its pieces are back in stock, and the customer was emailed.",
} as const;

export type OrderStep = keyof typeof STEP_MESSAGES;

/** Form fields: courier and tracking_no (shipped), reason (cancelled, undelivered). */
export async function moveOrder(id: number, step: OrderStep, _previous: FormState, form: FormData): Promise<FormState> {
  if (!Object.hasOwn(STEP_MESSAGES, step)) return failure("Unknown step.");
  try {
    await adminApi(`/v1/admin/orders/${id}/steps`, {
      method: "POST",
      body: { step, courier: optional(form, "courier"), tracking_no: optional(form, "tracking_no"), reason: optional(form, "reason") },
    });
  } catch (error) {
    return errorState(error);
  }
  // Pieces back in stock show in the shop at once.
  if (step === "cancelled" || step === "undelivered") updateTag("catalog");
  refresh();
  return success(STEP_MESSAGES[step]);
}

export async function addOrderNote(id: number, _previous: FormState, form: FormData): Promise<FormState> {
  try {
    await adminApi(`/v1/admin/orders/${id}/notes`, { method: "POST", body: { note: text(form, "note") } });
  } catch (error) {
    return errorState(error);
  }
  refresh();
  return success("Note added.");
}

const RETURN_MESSAGES = {
  approve: "Return approved. The customer was emailed.",
  reject: "Return rejected. The customer was emailed.",
  receive: "Marked as received. The pieces are back in stock.",
  refund: "Refund recorded. The customer was emailed.",
} as const;

export type ReturnAction = keyof typeof RETURN_MESSAGES;

/** Form fields: note (approve, reject); refund in whole rupees and reference (refund). */
export async function updateReturn(id: number, action: ReturnAction, _previous: FormState, form: FormData): Promise<FormState> {
  if (!Object.hasOwn(RETURN_MESSAGES, action)) return failure("Unknown step.");
  let body: Record<string, unknown> = {};
  if (action === "approve" || action === "reject") body = { note: optional(form, "note") };
  if (action === "refund") {
    const rupees = number(form, "refund");
    if (rupees === null || !Number.isInteger(rupees) || rupees < 0) {
      return failure("Please check the highlighted fields.", { refund: "Enter the amount you sent, in whole rupees, e.g. 2450." });
    }
    body = { refund_paisa: rupees * 100, reference: optional(form, "reference") };
  }
  try {
    await adminApi(`/v1/admin/returns/${id}/${action}`, { method: "POST", body });
  } catch (error) {
    const state = errorState(error);
    if (state.fields?.refund_paisa) state.fields.refund = state.fields.refund_paisa;
    return state;
  }
  if (action === "receive") updateTag("catalog");
  refresh();
  return success(RETURN_MESSAGES[action]);
}

/** Blocking an account logs it out everywhere and stops it logging in. */
export async function setCustomerStatus(id: number, status: "active" | "blocked"): Promise<FormState> {
  if (status !== "active" && status !== "blocked") return failure("Unknown status.");
  try {
    await adminApi(`/v1/admin/customers/${id}`, { method: "PUT", body: { status } });
  } catch (error) {
    return errorState(error);
  }
  refresh();
  return success(status === "blocked" ? "Account blocked. It was logged out everywhere." : "Account unblocked.");
}
