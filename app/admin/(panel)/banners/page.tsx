import type { Metadata } from "next";
import { AddBannerButton, BannerRows } from "@/components/admin/banner-manager";
import { EmptyState, PageHeader } from "@/components/admin/page-parts";
import { adminApi } from "@/lib/admin/session";
import type { Banner } from "@/lib/admin/types";

export const metadata: Metadata = { title: "Banners" };

/** The home page's banners, in their order. */
export default async function BannersPage() {
  const banners = await adminApi<Banner[]>("/v1/admin/banners");
  const shown = banners.filter((banner) => banner.is_active);

  return (
    <>
      <PageHeader
        title="Banners"
        description="Banners on the home page, e.g. for a sale or new arrivals. The first one fills the top of the page; without banners, the page shows its own welcome text."
        actions={<AddBannerButton />}
      />
      {banners.length === 0 ? (
        <EmptyState title="No banners yet">Add one with “New banner”: an image, a title and a link to a page of the shop.</EmptyState>
      ) : (
        <BannerRows banners={[...shown, ...banners.filter((banner) => !banner.is_active)]} />
      )}
    </>
  );
}
