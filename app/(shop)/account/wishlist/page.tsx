import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { ProductCard } from "@/components/shop/product-card";
import { Button } from "@/components/ui/button";
import { panelClass } from "@/components/forms/styles";
import { customerApi, requireCustomer } from "@/lib/account/session";
import { privatePageMetadata } from "@/lib/seo";
import type { ProductCard as Card } from "@/lib/shop";

export const metadata = privatePageMetadata("Your wishlist", "/account/wishlist");

/** The products the customer saved (owner decision 2026-12-02: accounts only), the latest first. */
export default async function WishlistPage() {
  await requireCustomer();
  const { items, slugs } = await customerApi<{ items: Card[]; slugs: string[] }>("/v1/account/wishlist");
  const gone = slugs.length - items.length;

  return (
    <div className="grid gap-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Wishlist</h1>
        <p className="mt-2 text-muted-foreground">Products you saved with the heart. Tap it again to remove one.</p>
      </div>
      {items.length === 0 ? (
        <div className={`${panelClass} text-center`}>
          <p className="text-muted-foreground">{gone > 0 ? "The products you saved are no longer in the shop." : "Nothing saved yet."}</p>
          <Button asChild className="mt-5">
            <Link href="/">
              Start shopping <ArrowRight />
            </Link>
          </Button>
        </div>
      ) : (
        <>
          <ul className="grid grid-cols-2 gap-x-4 gap-y-8 sm:gap-x-6 md:grid-cols-3">
            {items.map((product) => (
              <li key={product.slug}>
                <ProductCard product={product} />
              </li>
            ))}
          </ul>
          {gone > 0 ? (
            <p className="text-sm text-muted-foreground">
              {gone} saved {gone === 1 ? "product is" : "products are"} no longer in the shop.
            </p>
          ) : null}
        </>
      )}
    </div>
  );
}
