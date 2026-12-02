"use client";

import { useTransition } from "react";
import Image from "next/image";
import Link from "next/link";
import { LoaderCircle, Minus, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { CartTotals, DiscountCodeForm, FreeDeliveryHint } from "@/components/account/cart-summary";
import { panelClass } from "@/components/forms/styles";
import { removeCartItem, updateCartItem, type CartResult } from "@/lib/account/actions/cart";
import type { Cart, CartItem } from "@/lib/account/types";
import { notifyUiChange } from "@/lib/account/use-ui-state";
import { formatPrice } from "@/lib/format";
import { mediaSrc } from "@/lib/media";
import { productUrl } from "@/lib/shop";
import { cn } from "@/lib/utils";

/** The cart: each colour and size with its quantity, and the total of what can be ordered. */
export function CartView({ cart }: { cart: Cart }) {
  if (cart.items.length === 0) {
    return (
      <div className={cn(panelClass, "text-center")}>
        <p className="font-medium">Your cart is empty.</p>
        <Button asChild className="mt-5">
          <Link href="/">Continue shopping</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
      <ul className="grid gap-4 lg:col-span-8">
        {cart.items.map((item) => (
          <CartLine key={item.id} item={item} />
        ))}
      </ul>
      <aside className={cn(panelClass, "grid gap-4 lg:sticky lg:top-24 lg:col-span-4")}>
        <h2 className="text-lg font-semibold">Summary</h2>
        <CartTotals cart={cart} />
        <FreeDeliveryHint cart={cart} />
        <DiscountCodeForm cart={cart} />
        {cart.can_checkout ? (
          <Button asChild size="lg">
            <Link href="/checkout">Check out</Link>
          </Button>
        ) : (
          <>
            <p className="rounded-xl bg-orange-50 px-4 py-3 text-sm text-stitch-700">
              {cart.discount?.error && cart.items.every((item) => item.state === "ok") ? "The discount code needs your attention before you can check out." : "Some items need your attention before you can check out."}
            </p>
            <Button size="lg" disabled>
              Check out
            </Button>
          </>
        )}
        <p className="text-xs text-muted-foreground">Pay in cash when your order arrives.</p>
      </aside>
    </div>
  );
}

function CartLine({ item }: { item: CartItem }) {
  const [pending, startTransition] = useTransition();
  const run = (change: () => Promise<CartResult>) =>
    startTransition(async () => {
      const result = await change();
      if (result.ok) notifyUiChange();
      else if (result.sessionEnded) window.location.replace("/account/session-ended");
      else toast.error(result.message);
    });
  const canChange = item.state === "ok" || item.state === "reduced";

  return (
    <li className={cn(panelClass, "flex gap-4 p-4 sm:p-5", pending && "opacity-70")}>
      <Link href={productUrl(item.product.slug, item.color.slug)} className="relative aspect-[3/4] w-20 shrink-0 overflow-hidden rounded-xl bg-cotton-100 sm:w-24">
        {item.image ? <Image src={mediaSrc(item.image.path)} alt={item.image.alt} fill sizes="96px" className="object-cover" /> : null}
      </Link>
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <div className="flex items-start justify-between gap-3">
          <Link href={productUrl(item.product.slug, item.color.slug)} className="font-medium hover:text-denim-600">
            {item.product.name}
          </Link>
          <p className="shrink-0 font-semibold tabular-nums">{formatPrice(item.line_paisa)}</p>
        </div>
        <p className="text-sm text-muted-foreground">
          {item.color.name} · Size <span className="font-mono">{item.size}</span> · {formatPrice(item.price_paisa)} each
          {item.was_paisa !== null ? (
            <>
              {" "}
              <s>
                <span className="sr-only">was </span>
                {formatPrice(item.was_paisa)}
              </s>{" "}
              <span className="font-medium text-stitch-700">Sale</span>
            </>
          ) : null}
        </p>
        <StateNote item={item} onFix={(quantity) => run(() => updateCartItem(item.id, quantity))} />
        <div className="mt-auto flex items-center justify-between gap-3 pt-2">
          {canChange ? (
            <div className="flex items-center rounded-full border border-border bg-white">
              <button
                type="button"
                aria-label="One fewer"
                disabled={pending || item.quantity <= 1}
                onClick={() => run(() => updateCartItem(item.id, item.quantity - 1))}
                className="grid size-9 place-items-center rounded-full disabled:opacity-40"
              >
                <Minus className="size-4" />
              </button>
              <span className="w-8 text-center text-sm tabular-nums" aria-label={`Quantity ${item.quantity}`}>
                {item.quantity}
              </span>
              <button
                type="button"
                aria-label="One more"
                disabled={pending || (item.available !== null && item.quantity >= item.available)}
                onClick={() => run(() => updateCartItem(item.id, item.quantity + 1))}
                className="grid size-9 place-items-center rounded-full disabled:opacity-40"
              >
                <Plus className="size-4" />
              </button>
            </div>
          ) : (
            <span />
          )}
          <Button type="button" variant="ghost" size="sm" disabled={pending} onClick={() => run(() => removeCartItem(item.id))} className="text-muted-foreground hover:text-destructive">
            {pending ? <LoaderCircle className="animate-spin" /> : <Trash2 />} Remove
          </Button>
        </div>
      </div>
    </li>
  );
}

function StateNote({ item, onFix }: { item: CartItem; onFix: (quantity: number) => void }) {
  if (item.state === "reduced" && item.available !== null) {
    return (
      <p className="text-sm text-stitch-700">
        Only {item.available} left in this size.{" "}
        <button type="button" onClick={() => onFix(item.available ?? 1)} className="font-medium underline underline-offset-2">
          Change to {item.available}
        </button>
      </p>
    );
  }
  if (item.state === "sold_out") return <p className="text-sm text-stitch-700">Sold out in this size. Please remove it.</p>;
  if (item.state === "unavailable") return <p className="text-sm text-stitch-700">No longer in the shop. Please remove it.</p>;
  return null;
}
