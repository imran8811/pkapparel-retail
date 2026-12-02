/*
 * Google Analytics 4 (owner decision 2026-12-02, question 23): page views (GA's own enhanced measurement follows the
 * address as customers move between pages) and the shop's e-commerce events. Nothing is sent when NEXT_PUBLIC_GA_ID
 * is not set, and never from the admin.
 */

type Gtag = (command: "event", name: string, params: Record<string, unknown>) => void;

export type AnalyticsItem = { item_id: string; item_name: string; price: number; quantity?: number; item_variant?: string };

/** Sends an event once Google Analytics is loaded; does nothing otherwise. */
export function trackEvent(name: string, params: Record<string, unknown>): void {
  if (typeof window === "undefined") return;
  (window as unknown as { gtag?: Gtag }).gtag?.("event", name, params);
}

/** Amounts are kept in paisa; GA reports rupees (PKR). */
export function rupees(paisa: number): number {
  return paisa / 100;
}
