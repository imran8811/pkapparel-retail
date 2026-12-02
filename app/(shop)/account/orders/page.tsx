import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Package } from "lucide-react";
import { Button } from "@/components/ui/button";
import { panelClass } from "@/components/forms/styles";
import { customerApi, requireCustomer } from "@/lib/account/session";
import { OrderStatusBadge } from "@/components/account/order-status";
import type { OrderSummary } from "@/lib/account/types";
import { formatPrice } from "@/lib/format";
import { mediaSrc } from "@/lib/media";
import { privatePageMetadata } from "@/lib/seo";

export const metadata = privatePageMetadata("Your orders", "/account/orders");

const dateFormat = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Karachi" });

export default async function OrdersPage() {
  await requireCustomer();
  const orders = await customerApi<(OrderSummary & { image: string | null })[]>("/v1/account/orders");

  return (
    <div className="grid gap-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Orders</h1>
        <p className="mt-2 text-muted-foreground">Orders you placed while logged in, and those placed with your email address once it is confirmed.</p>
      </div>
      {orders.length === 0 ? (
        <div className={`${panelClass} text-center`}>
          <p className="text-muted-foreground">You have not ordered yet.</p>
          <Button asChild className="mt-5">
            <Link href="/">
              Start shopping <ArrowRight />
            </Link>
          </Button>
        </div>
      ) : (
        <ul className="grid gap-3">
          {orders.map((order) => (
            <li key={order.order_no}>
              <Link href={`/account/orders/${order.order_no}`} className={`${panelClass} flex items-center gap-4 p-4 transition-colors hover:border-denim-300 sm:p-5`}>
                <div className="relative aspect-[3/4] w-12 shrink-0 overflow-hidden rounded-lg bg-cotton-100">
                  {order.image ? <Image src={mediaSrc(order.image)} alt="" fill sizes="48px" className="object-cover" /> : <Package className="absolute inset-0 m-auto size-5 text-muted-foreground" />}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="font-mono font-medium">{order.order_no}</p>
                  <p className="text-sm text-muted-foreground">
                    {dateFormat.format(new Date(order.placed_at))} · {order.item_count} {order.item_count === 1 ? "item" : "items"} · {order.city}
                  </p>
                </div>
                <p className="hidden font-medium tabular-nums sm:block">{formatPrice(order.total_paisa)}</p>
                <OrderStatusBadge status={order.status} />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
