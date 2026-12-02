import { Suspense } from "react";
import Link from "next/link";
import { CheckoutForm } from "@/components/account/checkout-form";
import { AccountSkeleton } from "@/components/account/account-skeleton";
import { Container } from "@/components/layout/container";
import { Button } from "@/components/ui/button";
import { panelClass } from "@/components/forms/styles";
import { customerApi, getCart, getCustomer } from "@/lib/account/session";
import type { Address } from "@/lib/account/types";
import { privatePageMetadata } from "@/lib/seo";

export const metadata = privatePageMetadata("Checkout", "/checkout");

/** Checkout for customers and guests (owner decision 2026-12-02): cash on delivery. */
export default function CheckoutPage() {
  return (
    <section className="bg-cotton-100/60 py-10 sm:py-14">
      <Container>
        <h1 className="text-3xl font-bold tracking-[-0.02em] sm:text-4xl">Checkout</h1>
        <div className="mt-8">
          <Suspense fallback={<AccountSkeleton label="Loading checkout" />}>
            <CheckoutContent />
          </Suspense>
        </div>
      </Container>
    </section>
  );
}

async function CheckoutContent() {
  const [cart, customer] = await Promise.all([getCart(), getCustomer()]);
  if (!cart.can_checkout) {
    return (
      <div className={`${panelClass} text-center`}>
        <p className="font-medium">{cart.items.length === 0 ? "Your cart is empty." : "Some items in your cart need your attention first."}</p>
        <Button asChild className="mt-5">
          <Link href={cart.items.length === 0 ? "/" : "/cart"}>{cart.items.length === 0 ? "Continue shopping" : "Review your cart"}</Link>
        </Button>
      </div>
    );
  }
  const addresses = customer ? await customerApi<Address[]>("/v1/account/addresses") : [];

  return <CheckoutForm key={JSON.stringify(cart)} cart={cart} addresses={addresses} customerEmail={customer?.email ?? null} />;
}
