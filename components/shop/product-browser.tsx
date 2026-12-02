"use client";

import { useState, useSyncExternalStore } from "react";
import { XIcon } from "lucide-react";
import { ProductCard } from "@/components/shop/product-card";
import { compareSizes, SORTS, type ProductCard as Card, type ShopSort } from "@/lib/shop";
import { cn } from "@/lib/utils";

type Filters = { sizes: string[]; fits: string[]; sale: boolean; sort: ShopSort };

const noSubscription = () => () => {};

/** The filters in the address (?size=30,32&fit=Slim&sale=1&sort=price-asc), read after hydration so the page stays static. */
function useAddressFilters(): Filters | null {
  const search = useSyncExternalStore(noSubscription, () => window.location.search, () => null);
  if (search === null) return null;
  const params = new URLSearchParams(search);
  const list = (name: string) => (params.get(name) ?? "").split(",").filter(Boolean);
  const sort = SORTS.find((option) => option.value === params.get("sort"))?.value ?? "newest";
  return { sizes: list("size"), fits: list("fit"), sale: params.get("sale") === "1", sort };
}

function writeAddress(filters: Filters) {
  const url = new URL(window.location.href);
  for (const [name, value] of [
    ["size", filters.sizes.join(",")],
    ["fit", filters.fits.join(",")],
    ["sale", filters.sale ? "1" : ""],
    ["sort", filters.sort === "newest" ? "" : filters.sort],
  ]) {
    if (value) url.searchParams.set(name, value);
    else url.searchParams.delete(name);
  }
  window.history.replaceState(window.history.state, "", url);
}

/**
 * Products with filters by size (in stock), fit and sale, and a sort. Everything happens in the browser: the page itself
 * is static. Sold-out products come last. `labels`: the category name of each product, when the list mixes categories.
 */
export function ProductBrowser({ products, labels }: { products: Card[]; labels?: Record<string, string> }) {
  const fromAddress = useAddressFilters();
  const [chosen, setChosen] = useState<Filters | null>(null);
  const filters = chosen ?? fromAddress ?? { sizes: [], fits: [], sale: false, sort: "newest" };
  const anyOnSale = products.some((product) => product.was_paisa !== null);

  const sizes = [...new Set(products.flatMap((product) => product.sizes))].sort(compareSizes);
  const fits = [...new Set(products.map((product) => product.fit).filter((fit): fit is string => Boolean(fit)))].sort();

  const update = (changes: Partial<Filters>) => {
    const next = { ...filters, ...changes };
    setChosen(next);
    writeAddress(next);
  };
  const toggle = (list: string[], value: string) => (list.includes(value) ? list.filter((item) => item !== value) : [...list, value]);

  const shown = products
    .filter((product) => filters.sizes.length === 0 || filters.sizes.some((size) => product.sizes_in_stock.includes(size)))
    .filter((product) => filters.fits.length === 0 || (product.fit !== null && filters.fits.includes(product.fit)))
    .filter((product) => !filters.sale || product.was_paisa !== null)
    .map((product, index) => ({ product, index }))
    .sort(
      (a, b) =>
        Number(a.product.sold_out) - Number(b.product.sold_out) ||
        (filters.sort === "price-asc" ? a.product.price_paisa - b.product.price_paisa : filters.sort === "price-desc" ? b.product.price_paisa - a.product.price_paisa : 0) ||
        a.index - b.index,
    )
    .map(({ product }) => product);
  const filtered = filters.sizes.length > 0 || filters.fits.length > 0 || filters.sale;

  return (
    <div className="grid gap-8">
      <div className="grid gap-4 rounded-2xl border border-border bg-white p-4 sm:p-5">
        {sizes.length > 1 ? (
          <FilterRow label="Size" hint="in stock">
            {sizes.map((size) => (
              <Chip key={size} active={filters.sizes.includes(size)} onClick={() => update({ sizes: toggle(filters.sizes, size) })} mono>
                {size}
              </Chip>
            ))}
          </FilterRow>
        ) : null}
        {fits.length > 1 ? (
          <FilterRow label="Fit">
            {fits.map((fit) => (
              <Chip key={fit} active={filters.fits.includes(fit)} onClick={() => update({ fits: toggle(filters.fits, fit) })}>
                {fit}
              </Chip>
            ))}
          </FilterRow>
        ) : null}
        {anyOnSale ? (
          <FilterRow label="Offers">
            <Chip active={filters.sale} onClick={() => update({ sale: !filters.sale })}>
              On sale
            </Chip>
          </FilterRow>
        ) : null}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-muted-foreground" aria-live="polite">
            {shown.length} product{shown.length === 1 ? "" : "s"}
            {filtered ? (
              <button type="button" onClick={() => update({ sizes: [], fits: [], sale: false })} className="ml-3 inline-flex items-center gap-1 font-medium text-denim-700 hover:underline">
                <XIcon className="size-3.5" /> Clear filters
              </button>
            ) : null}
          </p>
          <label className="flex items-center gap-2 text-sm text-muted-foreground">
            Sort
            <select
              value={filters.sort}
              onChange={(event) => update({ sort: event.target.value as ShopSort })}
              className="h-9 rounded-full border border-input bg-white px-3 text-sm text-foreground outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/40"
            >
              {SORTS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>
        </div>
      </div>

      {shown.length > 0 ? (
        <ul className="grid grid-cols-2 gap-x-4 gap-y-8 sm:gap-x-6 md:grid-cols-3 xl:grid-cols-4">
          {shown.map((product, index) => (
            <li key={product.slug}>
              <ProductCard product={product} label={labels?.[product.slug]} preload={index === 0} />
            </li>
          ))}
        </ul>
      ) : (
        <p className="rounded-2xl border border-dashed border-border px-6 py-12 text-center text-muted-foreground">No products match these filters.</p>
      )}
    </div>
  );
}

function FilterRow({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-wrap items-center gap-2" role="group" aria-label={hint ? `${label} (${hint})` : label}>
      <span className="w-14 shrink-0 text-sm font-medium">{label}</span>
      {children}
    </div>
  );
}

function Chip({ active, onClick, mono, children }: { active: boolean; onClick: () => void; mono?: boolean; children: React.ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={cn(
        "min-w-10 rounded-full border px-3 py-1.5 text-sm transition-colors",
        mono && "font-mono",
        active ? "border-denim-900 bg-denim-900 text-white" : "border-border bg-white hover:border-denim-300",
      )}
    >
      {children}
    </button>
  );
}
