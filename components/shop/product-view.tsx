"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import Image from "next/image";
import { Banknote, RulerIcon, Truck } from "lucide-react";
import { AddToCart } from "@/components/shop/add-to-cart";
import { BackInStock } from "@/components/shop/back-in-stock";
import { Price } from "@/components/shop/price";
import { Stars } from "@/components/shop/stars";
import { WishlistButton } from "@/components/shop/wishlist-button";
import { rupees, trackEvent } from "@/lib/analytics";
import { formatPrice } from "@/lib/format";
import { mediaSrc } from "@/lib/media";
import type { Product } from "@/lib/shop";
import type { Site } from "@/lib/site";
import { cn } from "@/lib/utils";

const noSubscription = () => () => {};

/** ?color=… from the address. Read after hydration, so the page stays static. */
function useColorParam(): string | null {
  return useSyncExternalStore(noSubscription, () => new URLSearchParams(window.location.search).get("color"), () => null);
}

/**
 * Photos, price, rating, colour and size of a product page. `label` is its category ("Men's jeans pants"). A sold-out
 * size can be chosen too: it offers an email when it is back in stock.
 */
export function ProductView({ product, label, delivery }: { product: Product; label: string; delivery: Site["delivery"] }) {
  const requested = useColorParam();
  const [chosen, setChosen] = useState<string | null>(null);
  const [photo, setPhoto] = useState(0);
  const [size, setSize] = useState<string | null>(null);

  const color = product.colors.find((c) => c.slug === (chosen ?? requested)) ?? product.colors[0];
  const image = color.images[Math.min(photo, color.images.length - 1)];
  const chosenOption = color.sizes.find((s) => s.size === size) ?? null;
  const chosenSize = chosenOption?.size ?? null;
  const colorSoldOut = !color.sizes.some((s) => s.in_stock);

  useEffect(() => {
    trackEvent("view_item", { currency: "PKR", value: rupees(product.price_paisa), items: [{ item_id: product.slug, item_name: product.name, price: rupees(product.price_paisa) }] });
  }, [product.slug, product.name, product.price_paisa]);

  const selectColor = (slug: string) => {
    setChosen(slug);
    setPhoto(0);
    const url = new URL(window.location.href);
    url.searchParams.set("color", slug);
    window.history.replaceState(window.history.state, "", url);
  };

  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-12">
      <div className="min-w-0 lg:col-span-7">
        <div className="lg:sticky lg:top-24">
          <div className="relative aspect-[3/4] overflow-hidden rounded-3xl bg-white ring-1 ring-border">
            <Image key={image.path} src={mediaSrc(image.path)} alt={image.alt} fill preload sizes="(min-width: 1024px) 55vw, 100vw" className="object-cover" />
          </div>
          {color.images.length > 1 ? (
            <ul className="mt-3 flex gap-2 overflow-x-auto pb-1" aria-label="Photos">
              {color.images.map((thumb, index) => (
                <li key={thumb.path} className="shrink-0">
                  <button
                    type="button"
                    onClick={() => setPhoto(index)}
                    aria-label={`Show photo ${index + 1}: ${thumb.alt}`}
                    aria-current={index === photo ? "true" : undefined}
                    className={cn("relative block h-24 w-18 overflow-hidden rounded-xl bg-white ring-1 ring-border transition", index === photo ? "ring-2 ring-denim-600" : "opacity-80 hover:opacity-100")}
                  >
                    <Image src={mediaSrc(thumb.path)} alt="" fill sizes="72px" className="object-cover" />
                  </button>
                </li>
              ))}
            </ul>
          ) : null}
        </div>
      </div>

      <div className="grid min-w-0 grid-cols-1 content-start gap-7 lg:col-span-5">
        <div>
          <p className="font-mono text-[11px] tracking-[0.18em] text-denim-600 uppercase">{label}</p>
          <div className="mt-3 flex items-start justify-between gap-4">
            <h1 className="text-3xl leading-tight font-bold tracking-[-0.02em] sm:text-4xl">{product.name}</h1>
            <WishlistButton slug={product.slug} name={product.name} price={product.price_paisa} className="mt-1 shrink-0" />
          </div>
          {product.rating ? (
            <a href="#reviews" className="mt-3 inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground">
              <Stars rating={product.rating.average} /> {product.rating.average.toFixed(1)} ({product.rating.count} {product.rating.count === 1 ? "review" : "reviews"})
            </a>
          ) : null}
          <p className="mt-4 font-heading text-2xl font-semibold">
            <Price price={product.price_paisa} was={product.was_paisa} large />
          </p>
        </div>

        <div>
          <p className="text-sm">
            Colour: <span className="font-medium">{color.name}</span>
          </p>
          {product.colors.length > 1 ? (
            <div role="radiogroup" aria-label="Colour" className="mt-3 flex flex-wrap gap-2">
              {product.colors.map((option) => (
                <button
                  key={option.slug}
                  type="button"
                  role="radio"
                  aria-checked={option.slug === color.slug}
                  aria-label={option.name}
                  title={option.name}
                  onClick={() => selectColor(option.slug)}
                  className={cn(
                    "size-10 rounded-full ring-1 ring-black/10 ring-offset-2 ring-offset-background transition",
                    option.slug === color.slug ? "ring-2 ring-denim-900" : "hover:ring-denim-300",
                  )}
                  style={{ backgroundColor: option.hex ?? "#c8d8f4" }}
                />
              ))}
            </div>
          ) : null}
        </div>

        <div>
          <div className="flex items-center justify-between gap-3">
            <p className="text-sm">
              Size{chosenSize ? <span className="font-medium">: {chosenSize}</span> : null}
            </p>
            {product.size_chart ? (
              <a href="#size-guide" className="inline-flex items-center gap-1.5 text-sm font-medium text-denim-700 hover:underline">
                <RulerIcon className="size-4" /> Size guide
              </a>
            ) : null}
          </div>
          <div role="radiogroup" aria-label="Size" className="mt-3 flex flex-wrap gap-2">
            {color.sizes.map((option) => (
              <button
                key={option.size}
                type="button"
                role="radio"
                aria-checked={option.size === chosenSize}
                aria-label={option.in_stock ? option.size : `${option.size}, sold out`}
                onClick={() => setSize(option.size)}
                className={cn(
                  "h-11 min-w-12 rounded-xl border px-3 font-mono text-sm transition-colors",
                  !option.in_stock && "border-dashed bg-cotton-100 text-muted-foreground line-through",
                  option.size === chosenSize
                    ? option.in_stock
                      ? "border-denim-900 bg-denim-900 text-white"
                      : "border-denim-900 ring-1 ring-denim-900"
                    : "border-border hover:border-denim-300",
                  option.in_stock && option.size !== chosenSize && "bg-white",
                )}
              >
                {option.size}
              </button>
            ))}
          </div>
          {colorSoldOut ? <p className="mt-3 text-sm font-medium text-stitch-700">{color.name} is sold out in every size.</p> : null}
        </div>

        <AddToCart
          product={product.slug}
          name={product.name}
          price={product.price_paisa}
          color={color.slug}
          size={chosenOption?.in_stock ? chosenSize : null}
          soldOut={colorSoldOut || (chosenOption !== null && !chosenOption.in_stock)}
        />
        {chosenOption && !chosenOption.in_stock ? <BackInStock key={`${color.slug}/${chosenOption.size}`} product={product.slug} color={color.slug} colorName={color.name} size={chosenOption.size} /> : null}
        <ul className="grid gap-2 text-sm text-muted-foreground">
          <li className="flex items-center gap-2">
            <Truck aria-hidden className="size-4 shrink-0 text-denim-600" />
            {delivery.fee_paisa === 0
              ? "Free delivery across Pakistan"
              : delivery.free_over_paisa !== null
                ? `Free delivery on orders of ${formatPrice(delivery.free_over_paisa)} or more, otherwise ${formatPrice(delivery.fee_paisa)}`
                : `Delivery across Pakistan: ${formatPrice(delivery.fee_paisa)}`}
          </li>
          <li className="flex items-center gap-2">
            <Banknote aria-hidden className="size-4 shrink-0 text-denim-600" /> Cash on delivery: pay when your order arrives
          </li>
        </ul>
      </div>
    </div>
  );
}
