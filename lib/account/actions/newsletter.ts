"use server";

import { unstable_rethrow } from "next/navigation";
import { api, ApiError } from "@/lib/api";
import { clientIp } from "@/lib/account/session";
import { errorState, failure, success, text, type FormState } from "@/lib/forms";

/** Signs up for the newsletter: the API emails a confirmation link first (double opt-in). */
export async function subscribeNewsletter(_previous: FormState, form: FormData): Promise<FormState> {
  const email = text(form, "email");
  if (email === "") return failure("Please check the highlighted fields.", { email: "Enter your email address." });
  try {
    await api("/v1/newsletter", { method: "POST", body: { email }, clientIp: await clientIp() });
  } catch (error) {
    unstable_rethrow(error);
    if (error instanceof ApiError && error.status === 429) return failure("Too many sign-ups from your network. Please try again later.");
    return errorState(error);
  }
  return success("Almost done: please open the link we emailed you to confirm.");
}

/** The unsubscribe page's button (the link alone does nothing, so mail scanners opening it cannot unsubscribe anyone). */
export async function unsubscribeNewsletter(token: string): Promise<FormState> {
  try {
    await api("/v1/newsletter/unsubscribe", { method: "POST", body: { token } });
  } catch (error) {
    unstable_rethrow(error);
    if (error instanceof ApiError && (error.status === 404 || error.status === 422)) return failure("This unsubscribe link is not valid. If you still receive our emails, please contact us.");
    return errorState(error);
  }
  return success("You are unsubscribed. You will not receive our newsletter any more.");
}
