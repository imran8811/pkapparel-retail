import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { api, ApiError } from "@/lib/api";
import type { Product, ProductCard, ShopSections } from "@/lib/shop";

/*
 * Shop data from the API, cached until staff change something: every change to the catalog (products, colours,
 * stock, departments, categories, size charts) refreshes the tag "catalog" (lib/admin/actions).
 */

export async function getSections(): Promise<ShopSections> {
  "use cache";
  cacheLife("max");
  cacheTag("catalog");

  return api<ShopSections>("/v1/shop/sections");
}

/** Product cards the shop shows, newest first: of a department, a category in it, or a search. */
export async function getProducts(filters: { department?: string; category?: string; q?: string; limit?: number } = {}): Promise<ProductCard[]> {
  "use cache";
  cacheLife("max");
  cacheTag("catalog");

  return api<ProductCard[]>("/v1/products", { query: filters });
}

export async function getProduct(slug: string): Promise<Product | null> {
  "use cache";
  cacheLife("max");
  cacheTag("catalog");

  try {
    return await api<Product>(`/v1/products/${encodeURIComponent(slug)}`);
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) return null;
    throw error;
  }
}
