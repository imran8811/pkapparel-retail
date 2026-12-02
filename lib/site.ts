import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { api } from "@/lib/api";

/** The company's details, how customers reach the shop, and the delivery charge (Admin → Company & delivery). */
export type Site = {
  company: { name: string; legal_name: string | null; address: string | null; city: string; postal_code: string | null };
  contact: { phone: string | null; whatsapp: string | null; email: string | null };
  /** free_over_paisa: delivery is free from this amount (after a discount code), or never (null). */
  delivery: { fee_paisa: number; free_over_paisa: number | null };
};

export async function getSite(): Promise<Site> {
  "use cache";
  cacheLife("max");
  cacheTag("site");

  return api<Site>("/v1/site");
}
