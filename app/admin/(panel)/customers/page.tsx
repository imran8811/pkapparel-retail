import type { Metadata } from "next";
import Link from "next/link";
import { SearchIcon } from "lucide-react";
import { CustomerStatusButton } from "@/components/admin/customer-status-button";
import { EmptyState, PageHeader, Pill } from "@/components/admin/page-parts";
import { inputClass } from "@/components/admin/styles";
import { adminApi } from "@/lib/admin/session";
import { formatDay, formatRelative } from "@/lib/admin/time";
import type { AdminCustomer } from "@/lib/admin/types";
import { formatPrice } from "@/lib/format";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Customers" };

const LIMIT = 200;

/** Customer accounts, newest first. Guests who never made an account are only in Orders. */
export default async function CustomersPage({ searchParams }: PageProps<"/admin/customers">) {
  const q = ((await searchParams) as { q?: string }).q?.trim() || undefined;
  const customers = await adminApi<AdminCustomer[]>("/v1/admin/customers", { query: { q } });

  return (
    <>
      <PageHeader title="Customers" description="Accounts made on the shop, the newest first, with the orders they placed (not counting cancelled ones). Guests who did not make an account are only in Orders." />
      <form action="/admin/customers" className="relative mb-5 w-full sm:w-80">
        <SearchIcon className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
        <input name="q" defaultValue={q} placeholder="Name or email" aria-label="Search customers" className={cn(inputClass, "pl-9")} />
      </form>
      {customers.length === 0 ? (
        <EmptyState title={q ? "No customers match" : "No customer accounts yet"}>{q ? "Try another search." : "Accounts appear here as soon as customers sign up."}</EmptyState>
      ) : (
        <>
          <ul className="overflow-hidden rounded-2xl border bg-white">
            {customers.map((customer) => (
              <li key={customer.id} className="flex flex-wrap items-center gap-x-4 gap-y-1 border-b px-4 py-3 last:border-b-0 sm:px-5">
                <div className="min-w-0 flex-1">
                  <p className="font-medium">
                    {customer.name}{" "}
                    {customer.status === "blocked" ? <Pill tone="red">Blocked</Pill> : null}
                    {!customer.email_verified ? <Pill tone="muted">Email not confirmed</Pill> : null}
                  </p>
                  <p className="truncate text-sm text-muted-foreground">
                    <a href={`mailto:${customer.email}`} className="hover:text-foreground">
                      {customer.email}
                    </a>{" "}
                    · joined {formatDay(customer.created_at)}
                    {customer.last_login_at ? ` · last login ${formatRelative(customer.last_login_at)}` : ""}
                  </p>
                </div>
                <span className="text-right text-sm">
                  {customer.orders > 0 ? (
                    <Link href={`/admin/orders?${new URLSearchParams({ q: customer.email })}`} className="hover:text-denim-600">
                      {customer.orders} {customer.orders === 1 ? "order" : "orders"}
                    </Link>
                  ) : (
                    <span className="text-muted-foreground">No orders</span>
                  )}
                  {customer.orders > 0 ? <span className="block text-xs text-muted-foreground tabular-nums">{formatPrice(customer.total_paisa)}</span> : null}
                </span>
                <CustomerStatusButton customer={customer} />
              </li>
            ))}
          </ul>
          {customers.length >= LIMIT ? <p className="mt-6 text-sm text-muted-foreground">Only the newest {LIMIT} are shown: search to find the others.</p> : null}
        </>
      )}
    </>
  );
}
