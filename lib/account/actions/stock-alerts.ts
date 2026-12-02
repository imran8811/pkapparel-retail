"use server";

import { unstable_rethrow } from "next/navigation";
import { api, ApiError } from "@/lib/api";
import { clientIp, sessionToken } from "@/lib/account/session";

export type StockAlertResult = { ok: true } | { ok: false; message: string };

/** "Email me when it's back" for a sold-out size of a colour (anyone; a logged-in customer's request joins their account). */
export async function requestStockAlert(product: string, color: string, size: string, email: string): Promise<StockAlertResult> {
  try {
    await api("/v1/stock-alerts", { method: "POST", body: { product, color, size, email: email.trim() }, token: await sessionToken(), clientIp: await clientIp() });
    return { ok: true };
  } catch (error) {
    unstable_rethrow(error);
    if (error instanceof ApiError) {
      if (error.status === 422) return { ok: false, message: error.fields.email ?? Object.values(error.fields)[0] ?? error.message };
      if (error.status === 409 || error.status === 404) return { ok: false, message: error.message };
      if (error.status === 429) return { ok: false, message: "Too many requests from your network. Please try again later." };
      if (error.status === 401) return { ok: false, message: "Your session has ended. Please log in again." };
    }
    console.error("Stock alert failed", error);
    return { ok: false, message: "Something went wrong. Please try again." };
  }
}
