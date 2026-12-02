"use server";

import { refresh } from "next/cache";
import { unstable_rethrow } from "next/navigation";
import { apiWithMeta, ApiError } from "@/lib/api";
import { guestCartToken, rememberGuestCart, sessionToken, setUiState } from "@/lib/account/session";
import type { Cart } from "@/lib/account/types";

export type CartResult = { ok: true; cart: Cart } | { ok: false; message: string; sessionEnded?: boolean };

/** Adds pieces of one colour and size (the product page). A guest's first item creates their cart and its cookie. */
export async function addToCart(product: string, color: string, size: string, quantity = 1): Promise<CartResult> {
  return cartCall("/v1/cart/items", "POST", { product, color, size, quantity });
}

export async function updateCartItem(id: number, quantity: number): Promise<CartResult> {
  const result = await cartCall(`/v1/cart/items/${id}`, "PUT", { quantity });
  if (result.ok) refresh();
  return result;
}

export async function removeCartItem(id: number): Promise<CartResult> {
  const result = await cartCall(`/v1/cart/items/${id}`, "DELETE");
  if (result.ok) refresh();
  return result;
}

/** Keeps a discount code with the cart once it applies; the answer says why it does not. */
export async function applyDiscount(code: string): Promise<CartResult> {
  const result = await cartCall("/v1/cart/discount", "PUT", { code });
  if (result.ok) refresh();
  return result;
}

export async function removeDiscount(): Promise<CartResult> {
  const result = await cartCall("/v1/cart/discount", "DELETE");
  if (result.ok) refresh();
  return result;
}

async function cartCall(path: string, method: "POST" | "PUT" | "DELETE", body?: unknown): Promise<CartResult> {
  const token = await sessionToken();
  const guestToken = token ? undefined : await guestCartToken();
  try {
    const { data, meta } = await apiWithMeta<Cart, { cart_token?: string }>(path, {
      method,
      body,
      token,
      headers: guestToken ? { "X-Cart-Token": guestToken } : undefined,
    });
    if (meta.cart_token) await rememberGuestCart(meta.cart_token);
    await setUiState({ signedIn: Boolean(token), cartCount: data.item_count });
    return { ok: true, cart: data };
  } catch (error) {
    unstable_rethrow(error);
    if (error instanceof ApiError) {
      if (error.status === 401) return { ok: false, message: "Your session has ended. Please log in again.", sessionEnded: true };
      if (error.status === 422) return { ok: false, message: Object.values(error.fields)[0] ?? error.message };
      if (error.status === 404) return { ok: false, message: error.message };
      if (error.status === 429) return { ok: false, message: "Too many tries from your network. Please try again later." };
    }
    console.error("Cart change failed", error);
    return { ok: false, message: "Your cart could not be updated. Please try again." };
  }
}
