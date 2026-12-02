import { notFound } from "next/navigation";
import { OrderView } from "@/components/account/order-view";
import { ApiError } from "@/lib/api";
import { customerApi, requireCustomer } from "@/lib/account/session";
import type { Order } from "@/lib/account/types";
import { privatePageMetadata } from "@/lib/seo";

export const metadata = privatePageMetadata("Your order", "/account/orders");

export default async function AccountOrderPage({ params }: PageProps<"/account/orders/[orderNo]">) {
  await requireCustomer();
  const { orderNo } = await params;
  const order = await customerApi<Order>(`/v1/account/orders/${encodeURIComponent(orderNo)}`).catch((error: unknown) => {
    if (error instanceof ApiError && error.status === 404) notFound();
    throw error;
  });

  return <OrderView order={order} />;
}
