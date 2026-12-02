"use server";

import { refresh, updateTag } from "next/cache";
import { api } from "@/lib/api";
import { clientIp, customerApi } from "@/lib/account/session";
import { errorState, failure, success, text, type FormState } from "@/lib/forms";

const MAX_PHOTOS = 3;
const MAX_BYTES = 9 * 1024 * 1024;

/**
 * A review of a product of a delivered order (owner decision 2026-12-02: buyers only, shown at once), with up to 3
 * photos (shrunk in the browser first). On a guest's page with the order's key; otherwise as the logged-in customer.
 */
export async function submitReview(orderNo: string, key: string | null, _previous: FormState, form: FormData): Promise<FormState> {
  const photos = form.getAll("photos").filter((file): file is File => file instanceof File && file.size > 0);
  if (photos.length > MAX_PHOTOS) return failure("Please check the highlighted fields.", { photos: `Add at most ${MAX_PHOTOS} photos.` });
  if (photos.reduce((sum, file) => sum + file.size, 0) > MAX_BYTES) return failure("Please check the highlighted fields.", { photos: "These photos are too large together. Try fewer or smaller ones." });

  const body = new FormData();
  for (const name of ["product", "rating", "title", "body"]) body.set(name, text(form, name));
  if (key) body.set("key", key);
  photos.forEach((file, index) => body.set(`photo${index + 1}`, file, file.name || `photo-${index + 1}.jpg`));

  const no = encodeURIComponent(orderNo);
  try {
    if (key) {
      await api(`/v1/orders/${no}/reviews`, { method: "POST", body, clientIp: await clientIp(), timeoutMs: 60_000 });
    } else {
      await customerApi(`/v1/account/orders/${no}/reviews`, { method: "POST", body, timeoutMs: 60_000 });
    }
  } catch (error) {
    const state = errorState(error);
    for (const name of ["photo1", "photo2", "photo3"]) {
      if (state.fields?.[name]) state.fields.photos = state.fields[name];
    }
    return state;
  }
  // The review shows on the product's page at once.
  updateTag("catalog");
  refresh();
  return success("Thank you! Your review is on the product's page.");
}
