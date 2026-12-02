import type { Metadata } from "next";
import Link from "next/link";
import { EmptyState, FilterTabs, PageHeader, Pill } from "@/components/admin/page-parts";
import { adminApiWithMeta } from "@/lib/admin/session";
import { RETURN_STATUS } from "@/lib/admin/status";
import { formatDateTime } from "@/lib/admin/time";
import type { AdminReturn } from "@/lib/admin/types";
import { REFUND_METHOD_LABELS, type ReturnStatus } from "@/lib/account/types";
import { formatPrice } from "@/lib/format";

export const metadata: Metadata = { title: "Returns" };

/** Returns asked for by customers, newest first; each one is handled on its order's page. */
export default async function ReturnsPage({ searchParams }: PageProps<"/admin/returns">) {
  const search = (await searchParams) as { status?: string };
  const status = search.status && Object.hasOwn(RETURN_STATUS, search.status) ? (search.status as ReturnStatus) : undefined;
  const { data: returns, meta } = await adminApiWithMeta<AdminReturn[], { counts: Record<ReturnStatus, number> }>("/v1/admin/returns", { query: { status } });
  const total = Object.values(meta.counts).reduce((sum, count) => sum + count, 0);

  return (
    <>
      <PageHeader
        title="Returns"
        description="Customers can return pieces within 7 days of delivery and are refunded by JazzCash or Easypaisa. Open a return to approve or reject it, mark the pieces received, and record the refund."
      />
      <FilterTabs
        tabs={[
          { href: "/admin/returns", label: "All", count: total, active: !status },
          ...(Object.keys(RETURN_STATUS) as ReturnStatus[]).map((value) => ({
            href: `/admin/returns?status=${value}`,
            label: RETURN_STATUS[value].label,
            count: meta.counts[value] ?? 0,
            active: value === status,
          })),
        ]}
      />
      {returns.length === 0 ? (
        <EmptyState title={status ? "No returns here" : "No returns yet"}>Return requests appear here as soon as customers send them from their order&apos;s page.</EmptyState>
      ) : (
        <ul className="overflow-hidden rounded-2xl border bg-white">
          {returns.map((item) => (
            <li key={item.id} className="flex flex-wrap items-center gap-x-4 gap-y-1 border-b px-4 py-3 last:border-b-0 sm:px-5">
              <div className="min-w-0 flex-1">
                <Link href={`/admin/orders/${item.order_id}#returns`} className="font-medium hover:text-denim-600">
                  <span className="font-mono">{item.order_no}</span> · {item.customer_name}
                </Link>
                <p className="truncate text-sm text-muted-foreground">
                  {item.items.map((piece) => `${piece.quantity} × ${piece.product_name} (${piece.color}, ${piece.size})`).join(", ")}
                </p>
              </div>
              <span className="text-xs text-muted-foreground">{formatDateTime(item.created_at)}</span>
              <span className="w-28 text-right text-sm">
                <span className="tabular-nums">{formatPrice(item.refund_paisa ?? item.items_paisa)}</span>
                <span className="block text-xs text-muted-foreground">{REFUND_METHOD_LABELS[item.refund_method]}</span>
              </span>
              <Pill tone={RETURN_STATUS[item.status].tone}>{RETURN_STATUS[item.status].label}</Pill>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
