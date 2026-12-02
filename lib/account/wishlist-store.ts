"use client";

import { useEffect, useSyncExternalStore } from "react";

/*
 * The saved products' slugs, for the hearts on the shop's static pages. Loaded once per page load from /api/wishlist
 * when the customer is logged in, and updated by the heart buttons. A guest has no wishlist (accounts only).
 */

let slugs: ReadonlySet<string> | null = null;
let loading = false;
const listeners = new Set<() => void>();

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function setWishlist(list: string[]): void {
  slugs = new Set(list);
  for (const listener of listeners) listener();
}

function load(): void {
  if (loading) return;
  loading = true;
  fetch("/api/wishlist", { cache: "no-store" })
    .then((response) => (response.ok ? (response.json() as Promise<{ slugs: string[] }>) : { slugs: [] }))
    .then((data) => setWishlist(data.slugs))
    .catch(() => setWishlist([]));
}

/** The saved slugs, or null while unknown (and always for guests). */
export function useWishlist(signedIn: boolean): ReadonlySet<string> | null {
  const value = useSyncExternalStore(subscribe, () => slugs, () => null);
  useEffect(() => {
    if (signedIn && slugs === null) load();
  }, [signedIn]);
  return signedIn ? value : null;
}
