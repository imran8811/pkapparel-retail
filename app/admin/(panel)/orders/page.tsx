import type { Metadata } from "next";
import Link from "next/link";
import { SearchIcon } from "lucide-react";
import { EmptyState, FilterTabs, PageHeader, Pill } from "@/components/admin/page-parts";
import { inputClass } from "@/components/admin/styles";
import { adminApiWithMeta } from "@/lib/admin/session";
import { ORDER_STATUS } from "@/lib/admin/status";
import { formatDateTime } from "@/lib/admin/time";
import type { AdminOrderSummary } from "@/lib/admin/types";
import type { OrderStatus } from "@/lib/account/types";
import { formatPrice } from "@/lib/format";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Orders" };

export default async function OrdersPage({ searchParams }: PageProps<"/admin/orders">) {
  const search = (await searchParams) as { status?: string; q?: string };
  const status = search.status && Object.hasOwn(ORDER_STATUS, search.status) ? (search.status as OrderStatus) : undefined;
  const q = search.q?.trim() || undefined;
  const { data: orders, meta } = await adminApiWithMeta<AdminOrderSummary[], { counts: Record<OrderStatus, number>; limit: number }>("/v1/admin/orders", {
    query: { status, q },
  });
  const total = Object.values(meta.counts).reduce((sum, count) => sum + count, 0);
  const href = (value?: OrderStatus) => `/admin/orders${value || q ? `?${new URLSearchParams({ ...(value ? { status: value } : {}), ...(q ? { q } : {}) })}` : ""}`;

  return (
    <>
      <PageHeader title="Orders" description="Every order is cash on delivery. The newest first: placed orders wait to be packed, packed ones to be shipped." />
      <FilterTabs
        tabs={[
          { href: href(), label: "All", count: total, active: !status },
          ...(Object.keys(ORDER_STATUS) as OrderStatus[]).map((value) => ({ href: href(value), label: ORDER_STATUS[value].label, count: meta.counts[value] ?? 0, active: value === status })),
        ]}
      >
        <form action="/admin/orders" className="relative ml-auto w-full sm:w-72">
          {status ? <input type="hidden" name="status" value={status} /> : null}
          <SearchIcon className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <input name="q" defaultValue={q} placeholder="Order no., name, phone or email" aria-label="Search orders" className={cn(inputClass, "pl-9")} />
        </form>
      </FilterTabs>
      {orders.length === 0 ? (
        <EmptyState title={q || status ? "No orders here" : "No orders yet"}>{q ? "Try another search." : status ? "Orders appear here when they reach this step." : "Orders appear here as soon as customers place them."}</EmptyState>
      ) : (
        <>
          <ul className="overflow-hidden rounded-2xl border bg-white">
            {orders.map((order) => (
              <li key={order.id} className="flex flex-wrap items-center gap-x-4 gap-y-1 border-b px-4 py-3 last:border-b-0 sm:px-5">
                <div className="min-w-0 flex-1">
                  <Link href={`/admin/orders/${order.id}`} className="font-mono font-medium hover:text-denim-600">
                    {order.order_no}
                  </Link>
                  <p className="truncate text-sm text-muted-foreground">
                    {order.name} · {order.phone} · {order.city}
                    {order.guest ? " · guest" : ""}
                  </p>
                </div>
                <span className="text-xs text-muted-foreground">{formatDateTime(order.placed_at)}</span>
                <span className="w-24 text-right text-sm tabular-nums">{formatPrice(order.total_paisa)}</span>
                <Pill tone={ORDER_STATUS[order.status].tone}>{ORDER_STATUS[order.status].label}</Pill>
              </li>
            ))}
          </ul>
          {orders.length >= meta.limit ? <p className="mt-6 text-sm text-muted-foreground">Only the newest {meta.limit} are shown: search to find the others.</p> : null}
        </>
      )}
    </>
  );
}
