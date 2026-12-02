import { Suspense } from "react";
import { notFound } from "next/navigation";
import { AccountSkeleton } from "@/components/account/account-skeleton";
import { OrderView } from "@/components/account/order-view";
import { Container } from "@/components/layout/container";
import { api, ApiError } from "@/lib/api";
import { getCustomer } from "@/lib/account/session";
import type { Order } from "@/lib/account/types";
import { privatePageMetadata } from "@/lib/seo";

export const metadata = privatePageMetadata("Your order", "/orders");

/** An order's page without an account, opened with the key from its email link (and right after checkout). */
export default function GuestOrderPage({ params, searchParams }: PageProps<"/orders/[orderNo]">) {
  return (
    <section className="py-10 sm:py-14">
      <Container>
        <Suspense fallback={<AccountSkeleton label="Loading your order" />}>
          <GuestOrder params={params} searchParams={searchParams} />
        </Suspense>
      </Container>
    </section>
  );
}

async function GuestOrder({ params, searchParams }: PageProps<"/orders/[orderNo]">) {
  const [{ orderNo }, query] = await Promise.all([params, searchParams]);
  const key = typeof query.key === "string" ? query.key : "";
  const order = await api<Order>(`/v1/orders/${encodeURIComponent(orderNo)}`, { query: { key } }).catch((error: unknown) => {
    if (error instanceof ApiError && error.status === 404) notFound();
    throw error;
  });
  const customer = await getCustomer();

  return <OrderView order={order} placed={query.placed === "1"} offerAccount={!customer} orderKey={key} />;
}
