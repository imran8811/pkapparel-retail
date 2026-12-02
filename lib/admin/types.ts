import type { Order, OrderReturn, OrderSummary } from "@/lib/account/types";
import type { ProductReview } from "@/lib/shop";

/** The logged-in staff member. Every account can do everything in the admin (owner decision 2026-12-01). */
export type Staff = { id: number; name: string; email: string };

export type StaffAccount = Staff & { is_active: boolean; last_login_at: string | null; created_at: string };

export type AdminSettings = {
  company: { name: string; legal_name: string | null; address: string | null; city: string; postal_code: string | null };
  contact: { phone: string | null; whatsapp: string | null; email: string | null };
  /** The delivery charge of every order, and the amount from which it is free (null: never), in paisa. */
  delivery: { fee_paisa: number; free_over_paisa: number | null };
  /** Emails an hour that newsletters and back-in-stock alerts may use. */
  newsletter: { per_hour: number };
};

/* ----- Catalog ----- */

export type Upload = { path: string; width: number; height: number; size: number };

export type SizeSystem = "waist" | "letter" | "other";

export type ProductStatus = "draft" | "active" | "archived";

export type AdminProductSummary = {
  id: number;
  slug: string;
  name: string;
  style_no: string | null;
  department: string;
  category: string;
  price_paisa: number;
  sale_price_paisa: number | null;
  status: ProductStatus;
  color_count: number;
  stock: number;
  thumbnail: string | null;
  created_at: string;
};

export type AdminImage = { path: string; alt: string; width: number; height: number };

export type AdminColor = {
  id: number;
  product_id: number;
  name: string;
  slug: string;
  hex: string | null;
  is_active: boolean;
  sort_order: number;
  images: AdminImage[];
  /** Every size of the product, in its order. */
  stock: { size: string; stock: number }[];
};

export type AdminProduct = {
  id: number;
  slug: string;
  name: string;
  style_no: string | null;
  department_id: number;
  category_id: number;
  /** The category's kind: its specs and sizes. */
  kind: string;
  /** The values of the kind's specs, by key. */
  specs: Record<string, string | null>;
  description: string;
  size_system: SizeSystem;
  sizes: string[];
  size_chart_id: number | null;
  price_paisa: number;
  /** On sale while it is set (below the price). */
  sale_price_paisa: number | null;
  status: ProductStatus;
  colors: AdminColor[];
  /** Pieces in stock, every colour and size. */
  stock: number;
  created_at: string;
  updated_at: string;
};

/** A detail of a kind of garment, e.g. "neckline" for T-shirts, with suggested values. */
export type CatalogSpec = { key: string; label: string; max: number; suggestions: string[] };

export type CatalogKind = { slug: string; label: string; size_systems: SizeSystem[]; specs: CatalogSpec[] };

export type CatalogDefinitions = {
  size_systems: { key: SizeSystem; label: string; sizes: string[] | null }[];
  types: CatalogKind[];
  departments: { id: number; slug: string; name: string }[];
  categories: { id: number; slug: string; name: string; kind: string }[];
};

export type AdminDepartment = { id: number; slug: string; name: string; possessive: string; sort_order: number; products: number };

export type AdminCategory = { id: number; slug: string; name: string; kind: string; sort_order: number; products: number };

export type AdminSizeChart = {
  id: number;
  name: string;
  size_system: SizeSystem;
  unit: "in" | "cm";
  measurements: string[];
  size_rows: { size: string; values: string[] }[];
  note: string | null;
  updated_at: string;
  product_count: number;
};

export type StockReason = "received" | "counted" | "damaged";

export type StockMovement = {
  id: number;
  color: string;
  size: string;
  change: number;
  stock_after: number;
  reason: StockReason;
  note: string | null;
  staff: string | null;
  created_at: string;
};

/* ----- Orders ----- */

export type AdminOrderSummary = OrderSummary & { id: number; name: string; phone: string; guest: boolean };

/**
 * A step in an order's history. event: placed, packed, shipped, delivered, undelivered, cancelled, note, return_requested,
 * return_approved, return_rejected, return_received, refunded. `by`: a staff member's name, "customer", or "" (the shop).
 */
export type OrderEvent = { event: string; note: string | null; by: string; created_at: string };

export type AdminOrder = Order & { id: number; customer_id: number | null; events: OrderEvent[] };

export type AdminReturn = OrderReturn & { order_id: number; order_no: string; customer_name: string };

export type AdminCustomer = {
  id: number;
  email: string;
  email_verified: boolean;
  name: string;
  created_at: string;
  status: "active" | "blocked";
  /** Orders that were not cancelled, and their value. */
  orders: number;
  total_paisa: number;
  last_login_at: string | null;
};

/** Reports over the last 7, 30 or 90 days (Pakistan dates). */
export type Report = {
  days: number;
  /** The first day, "2026-11-03". */
  since: string;
  summary: {
    orders: number;
    /** Pieces and value of the orders that were not cancelled. */
    items: number;
    ordered_paisa: number;
    average_paisa: number;
    delivered: number;
    delivered_paisa: number;
    cancelled: number;
    undelivered: number;
    refunds: number;
    refunded_paisa: number;
    /** What discount codes took off the orders (not cancelled). */
    discount_paisa: number;
  };
  by_day: { day: string; orders: number; items: number; total_paisa: number }[];
  best_sellers: { slug: string; name: string; pieces: number; total_paisa: number }[];
  by_city: { city: string; orders: number; total_paisa: number }[];
  /** Sizes with 2 pieces or fewer, of the products in the shop. */
  low_stock: { product_id: number; product_name: string; color: string; size: string; stock: number }[];
  /** The sold-out sizes most customers asked to be told about. */
  waiting: { product_id: number; product_name: string; color: string; size: string; waiting: number }[];
};

/* ----- Marketing ----- */

export type DiscountKind = "percent" | "amount" | "free_delivery";

export type DiscountCode = {
  id: number;
  code: string;
  kind: DiscountKind;
  /** percent: 1–90; amount: paisa; free_delivery: 0. */
  value: number;
  min_subtotal_paisa: number | null;
  /** Pakistan dates, "2026-12-25", both included. */
  starts_on: string | null;
  ends_on: string | null;
  max_uses: number | null;
  once_per_customer: boolean;
  applies_to_sale: boolean;
  is_active: boolean;
  note: string | null;
  created_at: string;
  /** Orders (not cancelled) that used it, and what it took off them. */
  uses: number;
  discounted_paisa: number;
};

export type AdminReview = ProductReview & {
  status: "visible" | "hidden";
  product: { name: string; slug: string };
  order_id: number | null;
  order_no: string | null;
};

export type NewsletterStatus = "draft" | "sending" | "sent";

export type Newsletter = {
  id: number;
  subject: string;
  body: string;
  button_label: string | null;
  button_url: string | null;
  status: NewsletterStatus;
  queued_at: string | null;
  finished_at: string | null;
  created_at: string;
  updated_at: string;
  staff: string | null;
  recipients: number;
  sent: number;
  failed: number;
};

export type NewsletterOverview = {
  subscribers: { pending: number; subscribed: number; unsubscribed: number };
  per_hour: number;
  newsletters: Newsletter[];
};

export type Banner = {
  id: number;
  image: { path: string; width: number; height: number };
  title: string;
  text: string | null;
  button_label: string | null;
  link: string | null;
  position: number;
  is_active: boolean;
  updated_at: string;
};
