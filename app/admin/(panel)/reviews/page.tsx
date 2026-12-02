import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { EmptyState, FilterTabs, PageHeader, Pill } from "@/components/admin/page-parts";
import { ReviewStatusButton } from "@/components/admin/review-status-button";
import { Stars } from "@/components/shop/stars";
import { adminApiWithMeta } from "@/lib/admin/session";
import { formatDateTime } from "@/lib/admin/time";
import type { AdminReview } from "@/lib/admin/types";
import { mediaSrc } from "@/lib/media";
import { productUrl } from "@/lib/shop";

export const metadata: Metadata = { title: "Reviews" };

const TABS = [
  { value: undefined, label: "All" },
  { value: "visible", label: "Shown" },
  { value: "hidden", label: "Hidden" },
] as const;

/** Reviews by buyers, newest first (owner decision 2026-12-02: shown at once; staff can hide them). */
export default async function ReviewsPage({ searchParams }: PageProps<"/admin/reviews">) {
  const asked = ((await searchParams) as { status?: string }).status;
  const status = asked === "visible" || asked === "hidden" ? asked : undefined;
  const { data: reviews, meta } = await adminApiWithMeta<AdminReview[], { counts: Record<"visible" | "hidden", number>; limit: number }>("/v1/admin/reviews", { query: { status } });

  return (
    <>
      <PageHeader
        title="Reviews"
        description="Buyers review the products of their delivered orders from the order's page, with up to 3 photos. Reviews show on the product's page at once, and the shop gets an email for each; hide any that should not be there."
      />
      <FilterTabs
        tabs={TABS.map((tab) => ({
          href: tab.value ? `/admin/reviews?status=${tab.value}` : "/admin/reviews",
          label: tab.label,
          count: tab.value ? meta.counts[tab.value] : meta.counts.visible + meta.counts.hidden,
          active: tab.value === status,
        }))}
      />
      {reviews.length === 0 ? (
        <EmptyState title={status ? "No reviews here" : "No reviews yet"}>Reviews appear here as soon as buyers write them.</EmptyState>
      ) : (
        <ul className="grid gap-3">
          {reviews.map((review) => (
            <li key={review.id} className="rounded-2xl border bg-white p-4 sm:p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                  <Stars rating={review.rating} />
                  <Link href={productUrl(review.product.slug)} target="_blank" className="font-medium hover:text-denim-600">
                    {review.product.name}
                  </Link>
                  {review.status === "hidden" ? <Pill tone="muted">Hidden</Pill> : null}
                </div>
                <ReviewStatusButton id={review.id} status={review.status} />
              </div>
              {review.title ? <p className="mt-2 font-semibold">{review.title}</p> : null}
              <p className="mt-1 text-sm leading-relaxed whitespace-pre-line">{review.body}</p>
              {review.photos.length > 0 ? (
                <ul className="mt-3 flex gap-2">
                  {review.photos.map((photo, index) => (
                    <li key={photo.path}>
                      <a href={mediaSrc(photo.path)} target="_blank" rel="noopener" className="relative block size-16 overflow-hidden rounded-lg ring-1 ring-border">
                        <Image src={mediaSrc(photo.path)} alt={`Photo ${index + 1}`} fill sizes="64px" className="object-cover" />
                      </a>
                    </li>
                  ))}
                </ul>
              ) : null}
              <p className="mt-3 text-xs text-muted-foreground">
                {review.author} · {formatDateTime(review.created_at)}
                {review.bought ? ` · bought ${review.bought}` : ""}
                {review.order_id && review.order_no ? (
                  <>
                    {" · order "}
                    <Link href={`/admin/orders/${review.order_id}`} className="font-mono hover:text-foreground">
                      {review.order_no}
                    </Link>
                  </>
                ) : null}
              </p>
            </li>
          ))}
        </ul>
      )}
      {reviews.length >= meta.limit ? <p className="mt-6 text-sm text-muted-foreground">Only the newest {meta.limit} are shown.</p> : null}
    </>
  );
}
