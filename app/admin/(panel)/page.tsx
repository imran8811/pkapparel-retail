import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { EmptyState, PageHeader, Panel, StatTile } from "@/components/admin/page-parts";
import { adminApiWithMeta, getStaff } from "@/lib/admin/session";
import { formatRelative } from "@/lib/admin/time";
import type { AdminOrderSummary, AdminReturn } from "@/lib/admin/types";
import type { OrderStatus, ReturnStatus } from "@/lib/account/types";
import { formatPrice } from "@/lib/format";

export const metadata: Metadata = { title: "Dashboard" };

/** What is waiting for the shop: orders to pack and ship, returns to answer and refunds to send. */
export default async function DashboardPage() {
  const [staff, orders, returns] = await Promise.all([
    getStaff(),
    adminApiWithMeta<AdminOrderSummary[], { counts: Record<OrderStatus, number> }>("/v1/admin/orders", { query: { status: "placed" } }),
    adminApiWithMeta<AdminReturn[], { counts: Record<ReturnStatus, number> }>("/v1/admin/returns", { query: { status: "requested" } }),
  ]);
  const counts = orders.meta.counts;
  const returnCounts = returns.meta.counts;
  // The oldest first: they have waited longest.
  const toPack = orders.data.slice(-8).reverse();
  const waiting = (counts.placed ?? 0) + (counts.packed ?? 0) + (returnCounts.requested ?? 0) + (returnCounts.received ?? 0);

  return (
    <>
      <PageHeader title={`Welcome, ${staff.name.split(" ")[0]}`} description="What is waiting for the shop. Each tile opens its list." />
      <div className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-5">
        <StatTile label="To pack" value={counts.placed ?? 0} note="Placed orders" href="/admin/orders?status=placed" attention={(counts.placed ?? 0) > 0} />
        <StatTile label="To ship" value={counts.packed ?? 0} note="Packed orders" href="/admin/orders?status=packed" attention={(counts.packed ?? 0) > 0} />
        <StatTile label="With the courier" value={counts.shipped ?? 0} note="Mark them delivered once paid" href="/admin/orders?status=shipped" />
        <StatTile label="Return requests" value={returnCounts.requested ?? 0} note="To approve or reject" href="/admin/returns?status=requested" attention={(returnCounts.requested ?? 0) > 0} />
        <StatTile label="Refunds to send" value={returnCounts.received ?? 0} note="Pieces received" href="/admin/returns?status=received" attention={(returnCounts.received ?? 0) > 0} />
      </div>

      {toPack.length > 0 ? (
        <Panel title="Waiting to be packed" description="The oldest first.">
          <ul className="grid gap-2">
            {toPack.map((order) => (
              <li key={order.id} className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
                <Link href={`/admin/orders/${order.id}`} className="font-mono font-medium hover:text-denim-600">
                  {order.order_no}
                </Link>
                <span className="min-w-0 flex-1 truncate text-muted-foreground">
                  {order.name} · {order.city} · {order.item_count} {order.item_count === 1 ? "piece" : "pieces"}
                </span>
                <span className="text-xs text-muted-foreground">{formatRelative(order.placed_at)}</span>
                <span className="w-24 text-right tabular-nums">{formatPrice(order.total_paisa)}</span>
              </li>
            ))}
          </ul>
          {(counts.placed ?? 0) > toPack.length ? (
            <Button asChild size="sm" variant="outline" className="mt-5">
              <Link href="/admin/orders?status=placed">
                All {counts.placed} placed orders <ArrowRight />
              </Link>
            </Button>
          ) : null}
        </Panel>
      ) : waiting === 0 ? (
        <EmptyState title="Nothing waiting">New orders and return requests appear here as soon as customers send them.</EmptyState>
      ) : null}
    </>
  );
}
