import Image from "next/image";
import { BadgeCheck } from "lucide-react";
import { Container } from "@/components/layout/container";
import { Stars } from "@/components/shop/stars";
import { mediaSrc } from "@/lib/media";
import type { Product } from "@/lib/shop";

const dateFormat = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Karachi" });

/** A product's reviews by buyers (owner decision 2026-12-02: buyers only, shown at once), newest first. */
export function ProductReviews({ product }: { product: Product }) {
  const { rating, reviews } = product;

  return (
    <section id="reviews" aria-labelledby="reviews-title" className="scroll-mt-24 border-t border-border py-14 sm:py-16">
      <Container>
        <h2 id="reviews-title" className="text-2xl font-bold tracking-tight">
          Reviews
        </h2>
        {rating ? (
          <p className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1">
            <Stars rating={rating.average} className="[&_svg]:size-5" />
            <span className="text-lg font-semibold">{rating.average.toFixed(1)} out of 5</span>
            <span className="text-muted-foreground">
              from {rating.count} {rating.count === 1 ? "review" : "reviews"} by buyers
            </span>
          </p>
        ) : (
          <p className="mt-3 text-muted-foreground">No reviews yet. Bought it? You can review it from your order&apos;s page once it is delivered.</p>
        )}

        {reviews.length > 0 ? (
          <ul className="mt-8 grid gap-5 md:grid-cols-2">
            {reviews.map((review) => (
              <li key={review.id} className="rounded-3xl border border-border bg-white p-6">
                <Stars rating={review.rating} />
                {review.title ? <p className="mt-3 font-semibold">{review.title}</p> : null}
                <p className="mt-2 leading-relaxed whitespace-pre-line text-foreground/85">{review.body}</p>
                {review.photos.length > 0 ? (
                  <ul className="mt-4 flex gap-2" aria-label="Photos">
                    {review.photos.map((photo, index) => (
                      <li key={photo.path}>
                        <a href={mediaSrc(photo.path)} target="_blank" rel="noopener" className="relative block size-20 overflow-hidden rounded-xl ring-1 ring-border">
                          <Image src={mediaSrc(photo.path)} alt={`Photo ${index + 1} by ${review.author}`} fill sizes="80px" className="object-cover" />
                        </a>
                      </li>
                    ))}
                  </ul>
                ) : null}
                <p className="mt-4 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-muted-foreground">
                  <span className="font-medium text-foreground">{review.author}</span>
                  <span className="inline-flex items-center gap-1 text-emerald-700">
                    <BadgeCheck aria-hidden className="size-4" /> Verified buyer
                  </span>
                  <span>· {dateFormat.format(new Date(review.created_at))}</span>
                  {review.bought ? <span>· Bought {review.bought}</span> : null}
                </p>
              </li>
            ))}
          </ul>
        ) : null}
      </Container>
    </section>
  );
}
