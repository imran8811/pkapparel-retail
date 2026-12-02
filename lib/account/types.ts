/* What the customer account and cart pages get from the API. */

import type { ProductImage } from "@/lib/shop";

export type Customer = { id: number; email: string; email_verified: boolean; name: string; created_at: string };

export type Address = {
  id: number;
  name: string;
  phone: string;
  /** House, street */
  line1: string;
  /** Area, landmark */
  line2: string | null;
  city: string;
  postal_code: string | null;
  is_default: boolean;
};

/**
 * A line's state: ok · reduced (fewer pieces are left than it holds: `available`) · sold_out · unavailable (the
 * product or colour is no longer in the shop).
 */
export type CartItemState = "ok" | "reduced" | "sold_out" | "unavailable";

export type CartItem = {
  id: number;
  product: { slug: string; name: string };
  color: { slug: string; name: string };
  size: string;
  image: Pick<ProductImage, "path" | "alt"> | null;
  /** What the customer pays: the sale price while the product is on sale. */
  price_paisa: number;
  /** The regular price while the product is on sale. */
  was_paisa: number | null;
  quantity: number;
  line_paisa: number;
  state: CartItemState;
  available: number | null;
};

export type Cart = {
  items: CartItem[];
  /** Pieces, every line. */
  item_count: number;
  /** The lines that can be ordered as they are. */
  subtotal_paisa: number;
  /** The discount code typed in the cart: what it takes off, or why it does not apply (error). */
  discount: { code: string; paisa: number; free_delivery: boolean; error: string | null } | null;
  discount_paisa: number;
  /** The delivery charge (none while the cart is empty, with a free-delivery code, or above the free delivery amount). */
  delivery_paisa: number;
  total_paisa: number;
  /** Delivery is free from this amount (after the discount), or never (null). */
  free_delivery_over_paisa: number | null;
  /** How much more the cart needs for free delivery, while it is charged. */
  free_delivery_missing_paisa: number | null;
  /** Every line can be ordered, and the discount code (if any) applies. */
  can_checkout: boolean;
};

/**
 * placed → packed → shipped → delivered (the cash is collected). undelivered: the courier brought it back; cancelled.
 * Undelivered and cancelled orders put their pieces back in stock.
 */
export type OrderStatus = "placed" | "packed" | "shipped" | "delivered" | "undelivered" | "cancelled";

/** requested → approved (or rejected) → received (the pieces are back in stock) → refunded. */
export type ReturnStatus = "requested" | "approved" | "rejected" | "received" | "refunded";

/** How refunds are paid (owner decision 2026-12-02). */
export type RefundMethod = "jazzcash" | "easypaisa";

export type OrderReturn = {
  id: number;
  status: ReturnStatus;
  reason: string;
  refund_method: RefundMethod;
  /** The mobile account number the refund goes to. */
  refund_account: string;
  refund_name: string;
  /** The returned pieces at the prices paid. */
  items_paisa: number;
  refund_paisa: number | null;
  /** The transfer's transaction ID. */
  refund_reference: string | null;
  /** From the shop: how to send the pieces back, or why the return was rejected. */
  staff_note: string | null;
  created_at: string;
  refunded_at: string | null;
  items: { order_item_id: number; product_name: string; color: string; size: string; quantity: number }[];
};

export type OrderSummary = {
  order_no: string;
  status: OrderStatus;
  placed_at: string;
  item_count: number;
  total_paisa: number;
  city: string;
};

/** An order as its customer sees it: copies of what was ordered and where it goes. Cash on delivery. */
export type Order = OrderSummary & {
  name: string;
  email: string;
  phone: string;
  address: { line1: string; line2: string | null; city: string; postal_code: string | null };
  note: string | null;
  payment_method: "cod";
  items: {
    id: number;
    product: { slug: string; name: string };
    color: string;
    size: string;
    image: string | null;
    price_paisa: number;
    quantity: number;
    line_paisa: number;
    /** Pieces that can still be returned (0 outside the return window). */
    returnable: number;
    /** On the customer's pages: "open" (it can be reviewed), "done" (reviewed from this order), or null. */
    review?: "open" | "done" | null;
  }[];
  subtotal_paisa: number;
  /** The discount code used, and what it took off (the total is after it). */
  discount_code: string | null;
  discount_paisa: number;
  delivery_paisa: number;
  courier: string | null;
  tracking_no: string | null;
  packed_at: string | null;
  shipped_at: string | null;
  delivered_at: string | null;
  cancelled_at: string | null;
  cancel_reason: string | null;
  /** The customer can cancel it (until it is packed). */
  can_cancel: boolean;
  /** The last day pieces can be returned, "2026-12-09" (Pakistan date); null before delivery. */
  return_deadline: string | null;
  /** Pieces can be returned today (delivered, within the return window). */
  returns_open: boolean;
  returns: OrderReturn[];
};

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  placed: "Placed",
  packed: "Packed",
  shipped: "Shipped",
  delivered: "Delivered",
  undelivered: "Not delivered",
  cancelled: "Cancelled",
};

export const RETURN_STATUS_LABELS: Record<ReturnStatus, string> = {
  requested: "Requested",
  approved: "Approved",
  rejected: "Rejected",
  received: "Received",
  refunded: "Refunded",
};

export const REFUND_METHOD_LABELS: Record<RefundMethod, string> = { jazzcash: "JazzCash", easypaisa: "Easypaisa" };
