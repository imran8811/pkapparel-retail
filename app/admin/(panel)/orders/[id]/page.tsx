import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeftIcon, PrinterIcon } from "lucide-react";
import { OrderNoteForm, OrderStepButtons, ReturnStepButtons } from "@/components/admin/order-actions";
import { PageHeader, Panel, Pill } from "@/components/admin/page-parts";
import { Button } from "@/components/ui/button";
import { ApiError } from "@/lib/api";
import { adminApi } from "@/lib/admin/session";
import { EVENT_LABELS, ORDER_STATUS, RETURN_STATUS } from "@/lib/admin/status";
import { formatDateTime, formatDay } from "@/lib/admin/time";
import type { AdminOrder } from "@/lib/admin/types";
import { REFUND_METHOD_LABELS } from "@/lib/account/types";
import { formatPrice } from "@/lib/format";
import { mediaSrc } from "@/lib/media";
import { getSite } from "@/lib/site";

export const metadata: Metadata = { title: "Order" };

/** Where the order is, for staff, and what happens next. */
function statusText(order: AdminOrder): string {
  switch (order.status) {
    case "placed":
      return "Waiting to be packed. The customer can still cancel it from their order's page.";
    case "packed":
      return `Packed ${formatDateTime(order.packed_at)}. Waiting for the courier.`;
    case "shipped":
      return `With ${order.courier}${order.tracking_no ? `, tracking number ${order.tracking_no}` : ""}, since ${formatDateTime(order.shipped_at)}. Mark it delivered once the courier has collected ${formatPrice(order.total_paisa)}.`;
    case "delivered":
      return `Delivered ${formatDateTime(order.delivered_at)}. ${order.returns_open ? `Pieces can be returned until ${formatDay(order.return_deadline)}.` : "The time to return pieces has passed."}`;
    case "undelivered":
      return "Came back undelivered. Its pieces are back in stock.";
    case "cancelled":
      return `Cancelled ${formatDateTime(order.cancelled_at)}${order.cancel_reason ? ` (${order.cancel_reason})` : ""}. Its pieces are back in stock.`;
  }
}

export default async function AdminOrderPage({ params }: PageProps<"/admin/orders/[id]">) {
  const { id } = await params;
  if (!/^\d+$/.test(id)) notFound();
  const [order, site] = await Promise.all([
    adminApi<AdminOrder>(`/v1/admin/orders/${id}`).catch((error: unknown) => {
      if (error instanceof ApiError && error.status === 404) notFound();
      throw error;
    }),
    getSite(),
  ]);
  const status = ORDER_STATUS[order.status];
  const { company } = site;
  // Suggested when approving a return; staff can change it.
  const returnAddress = company.address
    ? `Please send the pieces back to ${[company.name, company.address, [company.city, company.postal_code].filter(Boolean).join(" ")].join(", ")}, with the order number ${order.order_no} inside the parcel.`
    : "";

  return (
    <>
      <Link href="/admin/orders" className="mb-2 inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeftIcon className="size-3.5" /> Orders
      </Link>
      <PageHeader
        title={<span className="font-mono">{order.order_no}</span>}
        description={`Placed ${formatDateTime(order.placed_at)} · ${order.customer_id === null ? "guest" : "customer account"} · cash on delivery`}
        actions={
          <>
            <Button asChild size="sm" variant="outline">
              <Link href={`/admin/print/orders/${order.id}`} target="_blank">
                <PrinterIcon /> Print invoice
              </Link>
            </Button>
            <Pill tone={status.tone}>{status.label}</Pill>
          </>
        }
      />

      <Panel className="mb-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <p className="max-w-2xl text-sm">{statusText(order)}</p>
          <div className="flex flex-wrap gap-2">
            <OrderStepButtons id={order.id} status={order.status} totalPaisa={order.total_paisa} />
          </div>
        </div>
      </Panel>

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="grid min-w-0 gap-6">
          <Panel title={`${order.item_count} ${order.item_count === 1 ? "piece" : "pieces"}`}>
            <ul className="grid gap-3">
              {order.items.map((item) => (
                <li key={item.id} className="flex items-center gap-4">
                  <div className="relative aspect-[3/4] w-12 shrink-0 overflow-hidden rounded-lg bg-cotton-100">
                    {item.image ? <Image src={mediaSrc(item.image)} alt="" fill sizes="48px" className="object-cover" /> : null}
                  </div>
                  <div className="min-w-0 flex-1 text-sm">
                    <p className="font-medium">{item.product.name}</p>
                    <p className="text-muted-foreground">
                      {item.color} · Size <span className="font-mono">{item.size}</span> · {item.quantity} × {formatPrice(item.price_paisa)}
                    </p>
                  </div>
                  <p className="text-sm font-medium tabular-nums">{formatPrice(item.line_paisa)}</p>
                </li>
              ))}
            </ul>
            <dl className="mt-5 grid gap-1.5 border-t pt-4 text-sm">
              <div className="flex justify-between">
                <dt className="text-muted-foreground">Subtotal</dt>
                <dd className="tabular-nums">{formatPrice(order.subtotal_paisa)}</dd>
              </div>
              {order.discount_paisa > 0 ? (
                <div className="flex justify-between">
                  <dt className="text-muted-foreground">Discount ({order.discount_code})</dt>
                  <dd className="tabular-nums">-{formatPrice(order.discount_paisa)}</dd>
                </div>
              ) : null}
              <div className="flex justify-between">
                <dt className="text-muted-foreground">Delivery</dt>
                <dd className="tabular-nums">{formatPrice(order.delivery_paisa)}</dd>
              </div>
              <div className="flex justify-between text-base font-semibold">
                <dt>To collect on delivery</dt>
                <dd className="tabular-nums">{formatPrice(order.total_paisa)}</dd>
              </div>
            </dl>
          </Panel>

          {order.returns.length > 0 ? (
            <Panel id="returns" title="Returns" description="Approve or reject a request, mark the pieces received when they arrive, then send the refund and record it.">
              <div className="grid gap-4">
                {order.returns.map((item) => (
                  <article key={item.id} className="rounded-xl border p-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-sm font-medium">
                        Return #{item.id} · <span className="font-normal text-muted-foreground">{formatDateTime(item.created_at)}</span>
                      </p>
                      <Pill tone={RETURN_STATUS[item.status].tone}>{RETURN_STATUS[item.status].label}</Pill>
                    </div>
                    <ul className="mt-2 text-sm">
                      {item.items.map((piece) => (
                        <li key={piece.order_item_id}>
                          {piece.quantity} × {piece.product_name} ({piece.color}, size {piece.size})
                        </li>
                      ))}
                    </ul>
                    <dl className="mt-3 grid gap-x-4 gap-y-1 text-sm sm:grid-cols-[130px_minmax(0,1fr)]">
                      <dt className="text-muted-foreground">Reason</dt>
                      <dd className="whitespace-pre-line">{item.reason}</dd>
                      <dt className="text-muted-foreground">Refund to</dt>
                      <dd>
                        {REFUND_METHOD_LABELS[item.refund_method]} <span className="font-mono">{item.refund_account}</span> ({item.refund_name})
                      </dd>
                      <dt className="text-muted-foreground">Pieces&apos; value</dt>
                      <dd className="tabular-nums">{formatPrice(item.items_paisa)}</dd>
                      {item.staff_note ? (
                        <>
                          <dt className="text-muted-foreground">{item.status === "rejected" ? "Why rejected" : "Our note"}</dt>
                          <dd className="whitespace-pre-line">{item.staff_note}</dd>
                        </>
                      ) : null}
                      {item.refund_paisa !== null ? (
                        <>
                          <dt className="text-muted-foreground">Refunded</dt>
                          <dd>
                            {formatPrice(item.refund_paisa)} on {formatDateTime(item.refunded_at)}
                            {item.refund_reference ? `, transaction ID ${item.refund_reference}` : ""}
                          </dd>
                        </>
                      ) : null}
                    </dl>
                    <div className="mt-4 flex flex-wrap gap-2 empty:hidden">
                      <ReturnStepButtons item={item} returnAddress={returnAddress} />
                    </div>
                  </article>
                ))}
              </div>
            </Panel>
          ) : null}

          <Panel title="History">
            <ol className="mb-6 grid gap-3">
              {order.events.map((event, index) => (
                <li key={index} className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-3 text-sm">
                  <span aria-hidden className="mt-1.5 size-2 rounded-full bg-denim-300" />
                  <div>
                    <p>
                      <span className="font-medium">{EVENT_LABELS[event.event] ?? event.event}</span>
                      <span className="text-muted-foreground">
                        {" "}
                        · {formatDateTime(event.created_at)}
                        {event.by ? ` · ${event.by === "customer" ? "by the customer" : event.by}` : ""}
                      </span>
                    </p>
                    {event.note ? <p className="whitespace-pre-line text-muted-foreground">{event.note}</p> : null}
                  </div>
                </li>
              ))}
            </ol>
            <OrderNoteForm id={order.id} />
          </Panel>
        </div>

        <div className="grid gap-6">
          <Panel title="Deliver to">
            <address className="text-sm leading-relaxed not-italic">
              <span className="font-medium">{order.name}</span>
              <br />
              {order.phone}
              <br />
              {order.address.line1}
              {order.address.line2 ? `, ${order.address.line2}` : ""}
              <br />
              {[order.address.city, order.address.postal_code].filter(Boolean).join(" ")}
            </address>
            <p className="mt-3 text-sm break-words">
              <a href={`mailto:${order.email}`} className="text-denim-700 hover:underline">
                {order.email}
              </a>
            </p>
            {order.note ? <p className="mt-3 rounded-lg bg-cotton-100 px-3 py-2 text-sm">Note: {order.note}</p> : null}
          </Panel>
          {order.courier ? (
            <Panel title="Courier">
              <dl className="grid gap-1 text-sm">
                <dt className="text-muted-foreground">Courier</dt>
                <dd className="font-medium">{order.courier}</dd>
                {order.tracking_no ? (
                  <>
                    <dt className="mt-2 text-muted-foreground">Tracking number</dt>
                    <dd className="font-mono">{order.tracking_no}</dd>
                  </>
                ) : null}
              </dl>
            </Panel>
          ) : null}
        </div>
      </div>
    </>
  );
}
