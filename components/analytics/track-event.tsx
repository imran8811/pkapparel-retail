"use client";

import { useEffect } from "react";
import { trackEvent } from "@/lib/analytics";

/** Sends one analytics event when the page shows (e.g. "purchase" on the order's page right after checkout). */
export function TrackEvent({ name, params }: { name: string; params: Record<string, unknown> }) {
  const key = JSON.stringify(params);
  useEffect(() => {
    trackEvent(name, JSON.parse(key) as Record<string, unknown>);
  }, [name, key]);
  return null;
}
