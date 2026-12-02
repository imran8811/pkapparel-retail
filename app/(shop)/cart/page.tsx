import { Suspense } from "react";
import { CartView } from "@/components/account/cart-view";
import { Container } from "@/components/layout/container";
import { Skeleton } from "@/components/ui/skeleton";
import { getCart } from "@/lib/account/session";
import { privatePageMetadata } from "@/lib/seo";

export const metadata = privatePageMetadata("Your cart", "/cart");

export default function CartPage() {
  return (
    <section className="bg-cotton-100/60 py-10 sm:py-14">
      <Container>
        <h1 className="text-3xl font-bold tracking-[-0.02em] sm:text-4xl">Your cart</h1>
        <div className="mt-8">
          <Suspense fallback={<CartSkeleton />}>
            <CartContent />
          </Suspense>
        </div>
      </Container>
    </section>
  );
}

async function CartContent() {
  const cart = await getCart();
  // Keyed by the cart, so a page kept alive by the router shows the current cart when it comes back.
  return <CartView key={JSON.stringify(cart)} cart={cart} />;
}

function CartSkeleton() {
  return (
    <div className="grid gap-6 lg:grid-cols-12" aria-busy="true" aria-label="Loading your cart">
      <div className="grid gap-4 lg:col-span-8">
        <Skeleton className="h-36 rounded-3xl" />
        <Skeleton className="h-36 rounded-3xl" />
      </div>
      <Skeleton className="h-64 rounded-3xl lg:col-span-4" />
    </div>
  );
}
