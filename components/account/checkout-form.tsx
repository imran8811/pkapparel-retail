"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Banknote } from "lucide-react";
import { AddressFields } from "@/components/account/address-fields";
import { CartTotals } from "@/components/account/cart-summary";
import { ActionForm, CheckboxInput, FormMessage, SubmitButton, TextAreaInput, TextInput } from "@/components/forms/action-form";
import { panelClass } from "@/components/forms/styles";
import { placeOrder } from "@/lib/account/actions/checkout";
import type { Address, Cart } from "@/lib/account/types";
import { rupees, trackEvent } from "@/lib/analytics";
import { formatPrice } from "@/lib/format";
import { cn } from "@/lib/utils";

/**
 * Checkout, cash on delivery: where to deliver (a saved address or a new one), an email address for guests, a note,
 * and the order's summary.
 */
export function CheckoutForm({ cart, addresses, customerEmail }: { cart: Cart; addresses: Address[]; customerEmail: string | null }) {
  const first = addresses.find((address) => address.is_default) ?? addresses[0];
  const [choice, setChoice] = useState<string>(first ? String(first.id) : "new");

  useEffect(() => {
    trackEvent("begin_checkout", {
      currency: "PKR",
      value: rupees(cart.total_paisa),
      coupon: cart.discount?.code,
      items: cart.items.map((item) => ({ item_id: item.product.slug, item_name: item.product.name, item_variant: `${item.color.name} / ${item.size}`, price: rupees(item.price_paisa), quantity: item.quantity })),
    });
    // Once, when checkout opens.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <ActionForm action={placeOrder} fullReload className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
      <div className="grid gap-6 lg:col-span-7">
        <section aria-labelledby="delivery" className={panelClass}>
          <h2 id="delivery" className="text-lg font-semibold">
            Delivery address
          </h2>
          <input type="hidden" name="address_id" value={choice} />
          {addresses.length > 0 ? (
            <div role="radiogroup" aria-label="Delivery address" className="mt-5 grid gap-3">
              {[...addresses.map((address) => ({ value: String(address.id), address })), { value: "new", address: null }].map(({ value, address }) => (
                <label
                  key={value}
                  className={cn("flex cursor-pointer gap-3 rounded-2xl border p-4 text-sm transition-colors", choice === value ? "border-denim-900 bg-denim-50/60" : "border-border hover:border-denim-300")}
                >
                  <input type="radio" name="address_choice" value={value} checked={choice === value} onChange={() => setChoice(value)} className="mt-0.5 accent-denim-600" />
                  {address ? (
                    <span>
                      <span className="font-medium">{address.name}</span>, {address.phone}
                      <br />
                      <span className="text-muted-foreground">
                        {address.line1}
                        {address.line2 ? `, ${address.line2}` : ""}, {address.city}
                      </span>
                    </span>
                  ) : (
                    <span className="font-medium">A new address</span>
                  )}
                </label>
              ))}
            </div>
          ) : null}
          {choice === "new" ? (
            <div className="mt-5 grid gap-5">
              <AddressFields />
              {customerEmail ? <CheckboxInput name="save_address" label="Save this address to my account" defaultChecked /> : null}
            </div>
          ) : null}
        </section>

        <section aria-labelledby="contact" className={panelClass}>
          <h2 id="contact" className="text-lg font-semibold">
            Order emails
          </h2>
          {customerEmail ? (
            <p className="mt-2 text-sm text-muted-foreground">
              Your order confirmation goes to <strong className="text-foreground">{customerEmail}</strong>.
            </p>
          ) : (
            <div className="mt-5 grid gap-3">
              <TextInput label="Email" name="email" type="email" autoComplete="email" required hint="Your order confirmation and its link go here." />
              <p className="text-sm text-muted-foreground">
                Have an account?{" "}
                <Link href="/login?next=/checkout" className="font-medium text-denim-600 hover:underline">
                  Log in
                </Link>{" "}
                to use your saved addresses.
              </p>
            </div>
          )}
          <div className="mt-5">
            <TextAreaInput label="Note for delivery" name="note" maxLength={500} placeholder="e.g. Please call when you are near the gate" hint="Optional." />
          </div>
        </section>
      </div>

      <aside className={cn(panelClass, "grid gap-4 lg:sticky lg:top-24 lg:col-span-5")}>
        <h2 className="text-lg font-semibold">Your order</h2>
        <ul className="grid gap-2 text-sm">
          {cart.items.map((item) => (
            <li key={item.id} className="flex justify-between gap-4">
              <span className="min-w-0">
                {item.quantity} × {item.product.name}
                <span className="block text-xs text-muted-foreground">
                  {item.color.name} · Size {item.size}
                </span>
              </span>
              <span className="shrink-0 tabular-nums">{formatPrice(item.line_paisa)}</span>
            </li>
          ))}
        </ul>
        <div className="border-t pt-3">
          <CartTotals cart={cart} />
        </div>
        <p className="flex gap-3 rounded-xl bg-denim-50 px-4 py-3 text-sm text-denim-800">
          <Banknote aria-hidden className="mt-0.5 size-4 shrink-0" />
          <span>
            <strong>Cash on delivery.</strong> Pay {formatPrice(cart.total_paisa)} when your order arrives.
          </span>
        </p>
        <FormMessage />
        <SubmitButton size="lg" pendingLabel="Placing your order…">
          Place order
        </SubmitButton>
        <p className="text-center text-xs text-muted-foreground">
          By placing your order you agree to our{" "}
          <Link href="/terms" className="underline underline-offset-2 hover:text-foreground">
            terms
          </Link>{" "}
          and{" "}
          <Link href="/returns" className="underline underline-offset-2 hover:text-foreground">
            returns policy
          </Link>
          .
        </p>
        <Link href="/cart" className="text-center text-sm text-muted-foreground hover:text-foreground">
          Back to your cart
        </Link>
      </aside>
    </ActionForm>
  );
}
