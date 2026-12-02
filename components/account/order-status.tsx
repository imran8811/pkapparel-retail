import { ORDER_STATUS_LABELS, type OrderStatus } from "@/lib/account/types";
import { cn } from "@/lib/utils";

const TONES: Record<OrderStatus, string> = {
  placed: "bg-denim-50 text-denim-800",
  packed: "bg-denim-50 text-denim-800",
  shipped: "bg-denim-50 text-denim-800",
  delivered: "bg-emerald-50 text-emerald-800",
  undelivered: "bg-cotton-100 text-foreground",
  cancelled: "bg-cotton-100 text-foreground",
};

/** An order's status, as the customer sees it. */
export function OrderStatusBadge({ status, className }: { status: OrderStatus; className?: string }) {
  return <span className={cn("rounded-full px-2.5 py-0.5 text-xs font-medium", TONES[status], className)}>{ORDER_STATUS_LABELS[status] ?? status}</span>;
}
