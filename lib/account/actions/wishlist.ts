"use server";

import { refresh } from "next/cache";
import { unstable_rethrow } from "next/navigation";
import { apiWithMeta, ApiError } from "@/lib/api";
import { sessionToken } from "@/lib/account/session";

export type WishlistResult = { ok: true; slugs: string[] } | { ok: false; message: string; signedOut?: boolean };

/** Saves a product to the customer's wishlist, or removes it (owner decision 2026-12-02: accounts only). */
export async function toggleWishlist(slug: string, save: boolean): Promise<WishlistResult> {
  const token = await sessionToken();
  if (!token) return { ok: false, message: "Please log in to save items.", signedOut: true };
  try {
    const { data } = await apiWithMeta<{ slugs: string[] }>(`/v1/account/wishlist/${encodeURIComponent(slug)}`, { method: save ? "PUT" : "DELETE", token });
    // The wishlist page shows the change.
    refresh();
    return { ok: true, slugs: data.slugs };
  } catch (error) {
    unstable_rethrow(error);
    if (error instanceof ApiError) {
      if (error.status === 401) return { ok: false, message: "Your session has ended. Please log in again.", signedOut: true };
      if (error.status === 404 || error.status === 422) return { ok: false, message: Object.values(error.fields)[0] ?? error.message };
    }
    console.error("Wishlist change failed", error);
    return { ok: false, message: "Your wishlist could not be changed. Please try again." };
  }
}
