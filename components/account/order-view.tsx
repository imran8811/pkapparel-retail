import Image from "next/image";
import Link from "next/link";
import { Check, CircleCheck, Truck, UserPlus } from "lucide-react";
import { CancelOrderButton, ReturnRequestForm } from "@/components/account/order-actions";
import { OrderStatusBadge } from "@/components/account/order-status";
import { ReviewForm } from "@/components/account/review-form";
import { TrackEvent } from "@/components/analytics/track-event";
import { Button } from "@/components/ui/button";
import { panelClass } from "@/components/forms/styles";
import { REFUND_METHOD_LABELS, RETURN_STATUS_LABELS, type Order, type OrderReturn, type OrderStatus } from "@/lib/account/types";
import { rupees } from "@/lib/analytics";
import { formatPrice } from "@/lib/format";
import { mediaSrc } from "@/lib/media";
import { productUrl } from "@/lib/shop";
import { cn } from "@/lib/utils";

const dateFormat = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Karachi" });
const shortDate = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", timeZone: "Asia/Karachi" });

/** "2026-12-09" (a Pakistan date) → "9 December 2026" */
const formatDay = (day: string) => dateFormat.format(new Date(`${day}T12:00:00+05:00`));

const STEPS: { status: OrderStatus; label: string; at: (order: Order) => string | null }[] = [
  { status: "placed", label: "Placed", at: (order) => order.placed_at },
  { status: "packed", label: "Packed", at: (order) => order.packed_at },
  { status: "shipped", label: "Shipped", at: (order) => order.shipped_at },
  { status: "delivered", label: "Delivered", at: (order) => order.delivered_at },
];

/**
 * An order for its customer: where it is, what was ordered, where it goes and what to pay on delivery; cancelling it
 * until it is packed, and returning pieces after delivery. `placed`: it was just placed (a thank-you). `offerAccount`:
 * a guest, invited to create an account with the same details. `orderKey`: the key from the order's email links, on
 * a guest's page.
 */
export function OrderView({ order, placed = false, offerAccount = false, orderKey = null }: { order: Order; placed?: boolean; offerAccount?: boolean; orderKey?: string | null }) {
  const showReturns = order.status === "delivered" || order.returns.length > 0;
  // One review per product: its first line stands for the others (other colours or sizes).
  const reviewable = order.items.filter((item, index) => item.review && order.items.findIndex((other) => other.product.slug === item.product.slug) === index);

  return (
    <div className="grid grid-cols-1 gap-6">
      {placed ? (
        <TrackEvent
          name="purchase"
          params={{
            transaction_id: order.order_no,
            currency: "PKR",
            value: rupees(order.total_paisa),
            shipping: rupees(order.delivery_paisa),
            coupon: order.discount_code ?? undefined,
            items: order.items.map((item) => ({ item_id: item.product.slug, item_name: item.product.name, item_variant: `${item.color} / ${item.size}`, price: rupees(item.price_paisa), quantity: item.quantity })),
          }}
        />
      ) : null}
      {placed ? (
        <div role="status" className="flex gap-3 rounded-3xl bg-emerald-50 p-6 text-emerald-900">
          <CircleCheck aria-hidden className="mt-1 size-6 shrink-0" />
          <div>
            <p className="text-xl font-semibold">Thank you, {order.name.split(" ")[0]}! Your order is placed.</p>
            <p className="mt-1 text-sm">
              We emailed the details to {order.email}. Please pay <strong>{formatPrice(order.total_paisa)}</strong> in cash when it arrives.
            </p>
          </div>
        </div>
      ) : null}

      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">
            Order <span className="font-mono">{order.order_no}</span>
          </h1>
          <p className="mt-1 text-muted-foreground">Placed on {dateFormat.format(new Date(order.placed_at))}</p>
        </div>
        <OrderStatusBadge status={order.status} className="px-3 py-1 text-sm" />
      </div>

      <section aria-label="Where your order is" className={panelClass}>
        <OrderProgress order={order} />
        {order.can_cancel ? (
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t pt-5">
            <p className="text-sm text-muted-foreground">Changed your mind? You can cancel this order until we pack it.</p>
            <CancelOrderButton orderNo={order.order_no} orderKey={orderKey} />
          </div>
        ) : null}
      </section>

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
        <ul className={`${panelClass} grid gap-4 lg:col-span-7`}>
          {order.items.map((item) => (
            <li key={item.id} className="flex gap-4">
              <div className="relative aspect-[3/4] w-16 shrink-0 overflow-hidden rounded-xl bg-cotton-100">
                {item.image ? <Image src={mediaSrc(item.image)} alt="" fill sizes="64px" className="object-cover" /> : null}
              </div>
              <div className="min-w-0 flex-1">
                <Link href={productUrl(item.product.slug)} className="font-medium hover:text-denim-600">
                  {item.product.name}
                </Link>
                <p className="text-sm text-muted-foreground">
                  {item.color} · Size <span className="font-mono">{item.size}</span> · {item.quantity} × {formatPrice(item.price_paisa)}
                </p>
              </div>
              <p className="shrink-0 font-medium tabular-nums">{formatPrice(item.line_paisa)}</p>
            </li>
          ))}
          <li className="border-t pt-4">
            <dl className="grid gap-2 text-sm">
              <div className="flex justify-between gap-4">
                <dt className="text-muted-foreground">Subtotal</dt>
                <dd className="tabular-nums">{formatPrice(order.subtotal_paisa)}</dd>
              </div>
              {order.discount_paisa > 0 ? (
                <div className="flex justify-between gap-4 text-emerald-700">
                  <dt>Discount ({order.discount_code})</dt>
                  <dd className="tabular-nums">-{formatPrice(order.discount_paisa)}</dd>
                </div>
              ) : null}
              <div className="flex justify-between gap-4">
                <dt className="text-muted-foreground">Delivery</dt>
                <dd className="tabular-nums">{order.delivery_paisa === 0 ? "Free" : formatPrice(order.delivery_paisa)}</dd>
              </div>
              <div className="flex justify-between gap-4 text-base font-semibold">
                <dt>Total, cash on delivery</dt>
                <dd className="tabular-nums">{formatPrice(order.total_paisa)}</dd>
              </div>
            </dl>
          </li>
        </ul>

        <div className="grid gap-6 lg:col-span-5">
          <section className={panelClass}>
            <h2 className="font-semibold">Delivery to</h2>
            <address className="mt-2 text-sm leading-relaxed not-italic text-muted-foreground">
              {order.name}, {order.phone}
              <br />
              {order.address.line1}
              {order.address.line2 ? `, ${order.address.line2}` : ""}
              <br />
              {[order.address.city, order.address.postal_code].filter(Boolean).join(" ")}
            </address>
            {order.note ? <p className="mt-3 text-sm">Note: {order.note}</p> : null}
          </section>

          {offerAccount ? (
            <section className={panelClass}>
              <p className="flex items-center gap-2 font-semibold">
                <UserPlus aria-hidden className="size-4 text-denim-600" /> Save your details for next time
              </p>
              <p className="mt-2 text-sm text-muted-foreground">Create an account with {order.email}: your addresses are kept, and this order shows in it once you confirm your email.</p>
              <Button asChild variant="outline" className="mt-4">
                <Link href={`/signup?${new URLSearchParams({ email: order.email, name: order.name })}`}>Create an account</Link>
              </Button>
            </section>
          ) : null}
        </div>
      </div>

      {reviewable.length > 0 ? (
        <section aria-labelledby="your-reviews" className={cn(panelClass, "grid gap-4")}>
          <div>
            <h2 id="your-reviews" className="text-lg font-semibold">
              Review your pieces
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">Help other customers choose: how is the fit, the fabric, the colour?</p>
          </div>
          <ul className="grid gap-4">
            {reviewable.map((item) => (
              <li key={item.product.slug} className="grid gap-3 border-t pt-4 first:border-t-0 first:pt-0">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <Link href={productUrl(item.product.slug)} className="font-medium hover:text-denim-600">
                    {item.product.name}
                  </Link>
                  {item.review === "done" ? (
                    <span className="inline-flex items-center gap-1.5 text-sm text-emerald-700">
                      <Check aria-hidden className="size-4" /> Reviewed. Thank you!
                    </span>
                  ) : null}
                </div>
                {item.review === "open" ? <ReviewForm orderNo={order.order_no} orderKey={orderKey} product={item.product} /> : null}
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {showReturns ? (
        <section aria-labelledby="returns" className={cn(panelClass, "grid gap-5")}>
          <div>
            <h2 id="returns" className="text-lg font-semibold">
              Returns
            </h2>
            {order.return_deadline ? (
              <p className="mt-1 text-sm text-muted-foreground">
                {order.returns_open
                  ? `You can return pieces until ${formatDay(order.return_deadline)}. We refund you by JazzCash or Easypaisa once they arrive.`
                  : `Returns were possible until ${formatDay(order.return_deadline)}. If something is wrong with your order, please contact us.`}
              </p>
            ) : null}
          </div>
          {order.returns.length > 0 ? (
            <ul className="grid gap-3">
              {order.returns.map((item) => (
                <ReturnCard key={item.id} item={item} />
              ))}
            </ul>
          ) : null}
          {order.returns_open && order.items.some((item) => item.returnable > 0) ? <ReturnRequestForm order={order} orderKey={orderKey} /> : null}
        </section>
      ) : null}
    </div>
  );
}

/** Placed → packed → shipped → delivered, with each step's date; or why the order stopped. */
function OrderProgress({ order }: { order: Order }) {
  if (order.status === "cancelled") {
    return (
      <div>
        <p className="font-semibold">This order was cancelled{order.cancelled_at ? ` on ${dateFormat.format(new Date(order.cancelled_at))}` : ""}. Nothing is due.</p>
        {order.cancel_reason ? <p className="mt-1 text-sm text-muted-foreground">Reason: {order.cancel_reason}</p> : null}
      </div>
    );
  }
  if (order.status === "undelivered") {
    return (
      <div>
        <p className="font-semibold">This order could not be delivered and came back to us.</p>
        <p className="mt-1 text-sm text-muted-foreground">Nothing is due. If you still want these pieces, please contact us or place a new order.</p>
      </div>
    );
  }

  const reached = STEPS.findIndex((step) => step.status === order.status);
  return (
    <>
      <ol className="grid grid-cols-4 gap-2 sm:gap-3">
        {STEPS.map((step, index) => {
          const done = index <= reached;
          const at = step.at(order);
          return (
            <li key={step.status} aria-current={index === reached ? "step" : undefined} className="grid content-start gap-2">
              <span aria-hidden className={cn("h-1.5 rounded-full", done ? "bg-denim-600" : "bg-cotton-200")} />
              <span className={cn("flex items-center gap-1 text-sm font-medium", !done && "text-muted-foreground")}>
                {done ? <Check aria-hidden className="size-3.5 shrink-0 text-denim-600" /> : null}
                {step.label}
                <span className="sr-only">{done ? "" : ": not yet"}</span>
              </span>
              <span className="text-xs text-muted-foreground">{done && at ? shortDate.format(new Date(at)) : ""}</span>
            </li>
          );
        })}
      </ol>
      <p className="mt-5 flex gap-2 text-sm">
        {order.status === "shipped" ? <Truck aria-hidden className="mt-0.5 size-4 shrink-0 text-denim-600" /> : null}
        <span>
          {order.status === "placed" ? "We received your order and are getting it ready." : null}
          {order.status === "packed" ? "Your order is packed and goes to the courier soon." : null}
          {order.status === "shipped" ? (
            <>
              On its way with <strong>{order.courier}</strong>
              {order.tracking_no ? (
                <>
                  , tracking number <span className="font-mono">{order.tracking_no}</span>
                </>
              ) : null}
              . Please keep {formatPrice(order.total_paisa)} ready to pay in cash.
            </>
          ) : null}
          {order.status === "delivered" ? "Delivered. Thank you for shopping with PK Apparel!" : null}
        </span>
      </p>
    </>
  );
}

function ReturnCard({ item }: { item: OrderReturn }) {
  const next: Record<OrderReturn["status"], string> = {
    requested: "We are checking your request and will email you how to send the pieces back.",
    approved: "Approved: please send the pieces back as we explained in our email.",
    rejected: "We could not accept this return.",
    received: `We received the pieces. Your refund goes to ${REFUND_METHOD_LABELS[item.refund_method]} ${item.refund_account} soon.`,
    refunded: `Refunded ${formatPrice(item.refund_paisa ?? 0)} by ${REFUND_METHOD_LABELS[item.refund_method]} to ${item.refund_account}${item.refund_reference ? ` (transaction ID ${item.refund_reference})` : ""}.`,
  };

  return (
    <li className="rounded-2xl border border-border p-4 text-sm">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="font-medium">Return requested on {dateFormat.format(new Date(item.created_at))}</p>
        <span className={cn("rounded-full px-2.5 py-0.5 text-xs font-medium", item.status === "rejected" ? "bg-cotton-100" : item.status === "refunded" ? "bg-emerald-50 text-emerald-800" : "bg-denim-50 text-denim-800")}>
          {RETURN_STATUS_LABELS[item.status] ?? item.status}
        </span>
      </div>
      <ul className="mt-2 text-muted-foreground">
        {item.items.map((piece) => (
          <li key={piece.order_item_id}>
            {piece.quantity} × {piece.product_name} ({piece.color}, size {piece.size})
          </li>
        ))}
      </ul>
      <p className="mt-2">{next[item.status]}</p>
      {item.staff_note && (item.status === "approved" || item.status === "rejected") ? <p className="mt-2 rounded-xl bg-cotton-100 px-3 py-2 whitespace-pre-line">{item.staff_note}</p> : null}
    </li>
  );
}
