import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { LogoMark } from "@/components/brand/logo";
import { PrintButton } from "@/components/admin/print-button";
import { ApiError } from "@/lib/api";
import { adminApi } from "@/lib/admin/session";
import { formatDay } from "@/lib/admin/time";
import type { AdminOrder } from "@/lib/admin/types";
import { formatPrice } from "@/lib/format";
import { siteUrl } from "@/lib/seo";
import { getSite } from "@/lib/site";

export const metadata: Metadata = { title: "Invoice" };

const digits = (value: string | null) => (value ?? "").replace(/\D/g, "");

/** "Call or WhatsApp +92 3 000-911-000, email order@…" (the WhatsApp number is kept as digits only). */
function reachUs({ phone, whatsapp, email }: { phone: string | null; whatsapp: string | null; email: string | null }): string {
  const sameNumber = phone && whatsapp && digits(phone) === digits(whatsapp);
  return [
    phone && `${sameNumber ? "Call or WhatsApp" : "Call"} ${phone}`,
    whatsapp && !sameNumber && `WhatsApp +${digits(whatsapp)}`,
    email && `email ${email}`,
  ]
    .filter(Boolean)
    .join(", ");
}

/**
 * An order's invoice, printed to go in the parcel: what is in it, where it goes and the cash to collect. Outside the
 * admin frame so only the invoice prints.
 */
export default function PrintOrderPage({ params }: PageProps<"/admin/print/orders/[id]">) {
  return (
    <div className="min-h-svh bg-cotton-100 py-8 print:bg-white print:py-0">
      <style>{"@page { size: A4; margin: 14mm; }"}</style>
      <Suspense fallback={<p className="text-center text-sm text-muted-foreground">Loading the invoice…</p>}>
        <Invoice params={params} />
      </Suspense>
    </div>
  );
}

async function Invoice({ params }: Pick<PageProps<"/admin/print/orders/[id]">, "params">) {
  const { id } = await params;
  if (!/^\d+$/.test(id)) notFound();
  const [order, { company, contact }] = await Promise.all([
    adminApi<AdminOrder>(`/v1/admin/orders/${id}`).catch((error: unknown) => {
      if (error instanceof ApiError && error.status === 404) notFound();
      throw error;
    }),
    getSite(),
  ]);
  const shop = siteUrl.replace(/^https?:\/\//, "");

  return (
    <>
      <div className="mx-auto mb-4 flex max-w-[210mm] items-center justify-between gap-3 px-4 print:hidden">
        <Link href={`/admin/orders/${order.id}`} className="text-sm text-muted-foreground hover:text-foreground">
          ← Back to the order
        </Link>
        <PrintButton />
      </div>
      <main className="mx-auto max-w-[210mm] bg-white p-10 text-sm text-denim-950 shadow-sm print:max-w-none print:p-0 print:shadow-none">
        <header className="flex items-start justify-between gap-8 border-b pb-6">
          <LogoMark className="h-16 w-auto text-brand" />
          <div className="text-right leading-relaxed">
            <p className="font-semibold">{company.legal_name || company.name}</p>
            {company.address ? <p>{company.address}</p> : null}
            <p>{[company.city, company.postal_code].filter(Boolean).join(" ")}</p>
            {contact.phone ? <p>{contact.phone}</p> : null}
            {contact.email ? <p>{contact.email}</p> : null}
            <p>{shop}</p>
          </div>
        </header>

        <div className="mt-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="font-heading text-2xl font-semibold">Invoice</h1>
            <p className="mt-1">
              Order <span className="font-mono font-medium">{order.order_no}</span> · {formatDay(order.placed_at)}
            </p>
          </div>
          <p className="rounded-lg border-2 border-denim-950 px-4 py-2 text-base font-semibold">Cash on delivery: {formatPrice(order.total_paisa)}</p>
        </div>

        <section className="mt-6">
          <h2 className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">Deliver to</h2>
          <address className="mt-1 leading-relaxed not-italic">
            <span className="font-medium">{order.name}</span>, {order.phone}
            <br />
            {order.address.line1}
            {order.address.line2 ? `, ${order.address.line2}` : ""}
            <br />
            {[order.address.city, order.address.postal_code].filter(Boolean).join(" ")}
          </address>
          {order.note ? <p className="mt-2">Note: {order.note}</p> : null}
        </section>

        <table className="mt-8 w-full border-collapse text-left">
          <thead>
            <tr className="border-b-2 border-denim-950 text-xs tracking-wider uppercase">
              <th className="py-2 pr-3 font-semibold">Item</th>
              <th className="py-2 pr-3 font-semibold">Colour</th>
              <th className="py-2 pr-3 font-semibold">Size</th>
              <th className="py-2 pr-3 text-right font-semibold">Qty</th>
              <th className="py-2 pr-3 text-right font-semibold">Price</th>
              <th className="py-2 text-right font-semibold">Amount</th>
            </tr>
          </thead>
          <tbody>
            {order.items.map((item) => (
              <tr key={item.id} className="border-b">
                <td className="py-2 pr-3">{item.product.name}</td>
                <td className="py-2 pr-3">{item.color}</td>
                <td className="py-2 pr-3 font-mono">{item.size}</td>
                <td className="py-2 pr-3 text-right tabular-nums">{item.quantity}</td>
                <td className="py-2 pr-3 text-right tabular-nums">{formatPrice(item.price_paisa)}</td>
                <td className="py-2 text-right tabular-nums">{formatPrice(item.line_paisa)}</td>
              </tr>
            ))}
          </tbody>
          <tfoot className="tabular-nums">
            <tr>
              <td colSpan={5} className="pt-3 pr-3 text-right">
                Subtotal ({order.item_count} {order.item_count === 1 ? "piece" : "pieces"})
              </td>
              <td className="pt-3 text-right">{formatPrice(order.subtotal_paisa)}</td>
            </tr>
            {order.discount_paisa > 0 ? (
              <tr>
                <td colSpan={5} className="pt-1 pr-3 text-right">
                  Discount ({order.discount_code})
                </td>
                <td className="pt-1 text-right">-{formatPrice(order.discount_paisa)}</td>
              </tr>
            ) : null}
            <tr>
              <td colSpan={5} className="pt-1 pr-3 text-right">
                Delivery
              </td>
              <td className="pt-1 text-right">{formatPrice(order.delivery_paisa)}</td>
            </tr>
            <tr className="text-base font-semibold">
              <td colSpan={5} className="pt-2 pr-3 text-right">
                Total to pay in cash
              </td>
              <td className="pt-2 text-right">{formatPrice(order.total_paisa)}</td>
            </tr>
          </tfoot>
        </table>

        <footer className="mt-10 border-t pt-4 text-xs leading-relaxed text-muted-foreground">
          <p>Thank you for shopping with PK Apparel. Something not right? You can return pieces within 7 days of delivery from your order&apos;s page (the link is in your order emails).</p>
          <p className="mt-1">Questions? {reachUs(contact)}.</p>
        </footer>
      </main>
    </>
  );
}
