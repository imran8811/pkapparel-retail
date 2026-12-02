import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ImageIcon, PlusIcon, SearchIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { EmptyState, FilterTabs, PageHeader, Pill } from "@/components/admin/page-parts";
import { inputClass } from "@/components/admin/styles";
import { adminApiWithMeta } from "@/lib/admin/session";
import type { AdminProductSummary, ProductStatus } from "@/lib/admin/types";
import { formatPrice } from "@/lib/format";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Products" };

const STATUS: Record<ProductStatus, { label: string; tone: "green" | "neutral" | "muted" }> = {
  active: { label: "In the shop", tone: "green" },
  draft: { label: "Draft", tone: "neutral" },
  archived: { label: "Archived", tone: "muted" },
};

export default async function ProductsPage({ searchParams }: PageProps<"/admin/products">) {
  const search = (await searchParams) as { status?: string; q?: string };
  const status = search.status && Object.hasOwn(STATUS, search.status) ? (search.status as ProductStatus) : undefined;
  const q = search.q?.trim() || undefined;
  const { data: products, meta } = await adminApiWithMeta<AdminProductSummary[], { counts: Record<ProductStatus, number>; limit: number }>("/v1/admin/products", {
    query: { status, q },
  });
  const total = Object.values(meta.counts).reduce((sum, count) => sum + count, 0);
  const tabs: { value?: ProductStatus; label: string; count: number }[] = [
    { label: "All", count: total },
    ...(Object.keys(STATUS) as ProductStatus[]).map((value) => ({ value, label: STATUS[value].label, count: meta.counts[value] })),
  ];

  return (
    <>
      <PageHeader
        title="Products"
        description="Each product is one page in the shop, with its colours, photos, sizes, price and stock. The newest first."
        actions={
          <Button asChild size="sm">
            <Link href="/admin/products/new">
              <PlusIcon /> New product
            </Link>
          </Button>
        }
      />

      <FilterTabs
        tabs={tabs.map((tab) => ({
          href: `/admin/products${tab.value || q ? `?${new URLSearchParams({ ...(tab.value ? { status: tab.value } : {}), ...(q ? { q } : {}) })}` : ""}`,
          label: tab.label,
          count: tab.count,
          active: tab.value === status,
        }))}
      >
        <form action="/admin/products" className="relative ml-auto w-full sm:w-72">
          {status ? <input type="hidden" name="status" value={status} /> : null}
          <SearchIcon className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <input name="q" defaultValue={q} placeholder="Name, style no. or colour" aria-label="Search products" className={cn(inputClass, "pl-9")} />
        </form>
      </FilterTabs>

      {products.length === 0 ? (
        <EmptyState title={q ? "No products match" : "No products yet"}>{q ? "Try another search." : "Add the first one with “New product”."}</EmptyState>
      ) : (
        <>
          <ul className="overflow-hidden rounded-2xl border bg-white">
            {products.map((product) => (
              <li key={product.id} className="flex items-center gap-4 border-b px-4 py-3 last:border-b-0 sm:px-5">
                <div className="relative aspect-[3/4] w-12 shrink-0 overflow-hidden rounded-lg bg-cotton-100">
                  {product.thumbnail ? (
                    <Image src={`/${product.thumbnail}`} alt="" fill sizes="48px" className="object-cover" />
                  ) : (
                    <ImageIcon className="absolute inset-0 m-auto size-5 text-muted-foreground" />
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <Link href={`/admin/products/${product.id}`} className="font-medium hover:text-denim-600">
                    {product.name}
                  </Link>
                  <p className="mt-0.5 truncate text-xs text-muted-foreground">
                    {product.department} · {product.category} · {product.color_count} colour{product.color_count === 1 ? "" : "s"}
                    {product.style_no ? ` · ${product.style_no}` : ""}
                  </p>
                </div>
                <span className="hidden text-sm tabular-nums sm:block">{formatPrice(product.price_paisa)}</span>
                <span className={cn("hidden w-24 text-right text-sm tabular-nums sm:block", product.stock === 0 && "text-muted-foreground")}>{product.stock} in stock</span>
                <Pill tone={STATUS[product.status].tone}>{STATUS[product.status].label}</Pill>
              </li>
            ))}
          </ul>
          {products.length >= meta.limit ? <p className="mt-6 text-sm text-muted-foreground">Only the newest {meta.limit} are shown: search to find the others.</p> : null}
        </>
      )}
    </>
  );
}
