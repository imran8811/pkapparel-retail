import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { FilterTabs, PageHeader, Panel, StatTile } from "@/components/admin/page-parts";
import { adminApi } from "@/lib/admin/session";
import { ADMIN_TIME_ZONE, formatDay } from "@/lib/admin/time";
import type { Report } from "@/lib/admin/types";
import { formatPrice } from "@/lib/format";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Reports" };

const PERIODS = [7, 30, 90] as const;

const dayFormat = new Intl.DateTimeFormat("en-GB", { weekday: "short", day: "numeric", month: "short", timeZone: ADMIN_TIME_ZONE });

/** "2026-12-02" (a Pakistan date) → "Wed 2 Dec" */
const formatReportDay = (day: string) => dayFormat.format(new Date(`${day}T12:00:00+05:00`));

/**
 * Sales over the last 7, 30 or 90 days (Pakistan dates), best sellers, cities, and the sizes running low (owner
 * decision 2026-12-02: "all necessary reports").
 */
export default async function ReportsPage({ searchParams }: PageProps<"/admin/reports">) {
  const asked = Number(((await searchParams) as { days?: string }).days);
  const days = PERIODS.find((period) => period === asked) ?? 30;
  const report = await adminApi<Report>("/v1/admin/reports", { query: { days } });
  const { summary } = report;

  return (
    <>
      <PageHeader
        title="Reports"
        description={`Orders placed since ${formatDay(report.since)} (Pakistan time), not counting cancelled ones; their value includes delivery charges. Delivered: the cash couriers collected. Refunds: those sent in the period.`}
      />
      <FilterTabs tabs={PERIODS.map((period) => ({ href: `/admin/reports?days=${period}`, label: `Last ${period} days`, active: period === days }))} />

      <div className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-5">
        <StatTile label="Orders" value={(summary.orders - summary.cancelled).toLocaleString("en-PK")} note={`${summary.cancelled} cancelled`} />
        <StatTile
          label="Ordered"
          value={formatPrice(summary.ordered_paisa)}
          note={`${summary.items.toLocaleString("en-PK")} pieces · average order ${formatPrice(summary.average_paisa)}${summary.discount_paisa > 0 ? ` · ${formatPrice(summary.discount_paisa)} in discount codes` : ""}`}
        />
        <StatTile label="Delivered" value={summary.delivered.toLocaleString("en-PK")} note={`${formatPrice(summary.delivered_paisa)} collected`} />
        <StatTile label="Not delivered" value={summary.undelivered.toLocaleString("en-PK")} note="Came back from the courier" />
        <StatTile label="Refunds" value={formatPrice(summary.refunded_paisa)} note={`${summary.refunds} ${summary.refunds === 1 ? "return" : "returns"} refunded`} />
      </div>

      <div className="grid items-start gap-6 lg:grid-cols-2">
        <Panel title="Orders by day" description="Days without orders are left out.">
          <ReportTable
            empty="No orders in this period."
            head={["Day", "Orders", "Pieces", "Value"]}
            rows={report.by_day.map((row) => [formatReportDay(row.day), row.orders, row.items, formatPrice(row.total_paisa)])}
          />
        </Panel>
        <Panel title="Best sellers" description="The 10 products with the most pieces ordered.">
          <ReportTable
            empty="No orders in this period."
            head={["Product", "Pieces", "Value"]}
            rows={report.best_sellers.map((row) => [row.name, row.pieces, formatPrice(row.total_paisa)])}
          />
        </Panel>
        <Panel title="Cities" description="The 10 cities with the most orders.">
          <ReportTable empty="No orders in this period." head={["City", "Orders", "Value"]} rows={report.by_city.map((row) => [row.city, row.orders, formatPrice(row.total_paisa)])} />
        </Panel>
        <Panel title="Running low" description="Sizes with 2 pieces or fewer, of the products in the shop (today, not just this period).">
          <ReportTable
            empty="Every size has more than 2 pieces."
            head={["Product", "Colour", "Size", "In stock"]}
            textColumns={3}
            rows={report.low_stock.map((row) => [
              <Link key="product" href={`/admin/products/${row.product_id}`} className="hover:text-denim-600">
                {row.product_name}
              </Link>,
              row.color,
              <span key="size" className="font-mono">
                {row.size}
              </span>,
              row.stock === 0 ? <span className="text-destructive">Sold out</span> : row.stock,
            ])}
          />
        </Panel>
        <Panel title="Waiting for restock" description="Sold-out sizes customers asked to be emailed about (today, not just this period). They get one email when the size is back.">
          <ReportTable
            empty="Nobody is waiting for a size."
            head={["Product", "Colour", "Size", "Waiting"]}
            textColumns={3}
            rows={report.waiting.map((row) => [
              <Link key="product" href={`/admin/products/${row.product_id}`} className="hover:text-denim-600">
                {row.product_name}
              </Link>,
              row.color,
              <span key="size" className="font-mono">
                {row.size}
              </span>,
              row.waiting,
            ])}
          />
        </Panel>
      </div>
    </>
  );
}

/** A plain table: the first `textColumns` columns are text, the others numbers (right-aligned, digits in columns). */
function ReportTable({ head, rows, empty, textColumns = 1 }: { head: string[]; rows: ReactNode[][]; empty: string; textColumns?: number }) {
  if (rows.length === 0) return <p className="text-sm text-muted-foreground">{empty}</p>;
  const align = (index: number) => cn(index > 0 && "pl-3", index >= textColumns && "text-right tabular-nums");
  return (
    <div className="-mx-1 overflow-x-auto px-1">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b text-left text-xs text-muted-foreground">
            {head.map((label, index) => (
              <th key={label} scope="col" className={cn("pb-2 font-medium", align(index))}>
                {label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, rowIndex) => (
            <tr key={rowIndex} className="border-b last:border-b-0">
              {row.map((cell, index) => (
                <td key={index} className={cn("py-2", align(index))}>
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
