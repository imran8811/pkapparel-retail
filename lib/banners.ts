import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { api } from "@/lib/api";

/** A banner of the home page (Admin → Banners). link: a page of the shop ("/men") or an https:// address. */
export type ShopBanner = {
  id: number;
  image: { path: string; width: number; height: number };
  title: string;
  text: string | null;
  button_label: string | null;
  link: string | null;
};

/** The banners switched on, in staff order, cached until staff change one (tag "banners"). */
export async function getBanners(): Promise<ShopBanner[]> {
  "use cache";
  cacheLife("max");
  cacheTag("banners");

  return api<ShopBanner[]>("/v1/banners");
}
