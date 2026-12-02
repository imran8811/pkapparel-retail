import type { Metadata } from "next";
import Link from "next/link";
import { companyLine, ContactLines } from "@/components/content/contact-lines";
import { PolicyPage } from "@/components/content/policy-page";
import { getSite } from "@/lib/site";

export const metadata: Metadata = {
  title: "Contact us",
  description: "Call, WhatsApp or email PK Apparel's online shop about an order, a return or a size.",
  alternates: { canonical: "/contact" },
};

export default async function ContactPage() {
  const { company, contact } = await getSite();

  return (
    <PolicyPage current="/contact" title="Contact us" intro="Questions about an order, a return or a size? We are glad to help." updated={false}>
      <ContactLines contact={contact} />
      <p>About an order, please include its number (for example PK-261202-4821): it is in your order emails and on your order&apos;s page.</p>
      <h2>Before you write</h2>
      <ul>
        <li>
          Your order&apos;s page shows where your order is, with the courier&apos;s tracking number once it ships. Customers with an account find their orders under <Link href="/account/orders">Your account → Orders</Link>.
        </li>
        <li>
          Returns start from your order&apos;s page, within 7 days of delivery: see <Link href="/returns">Returns and refunds</Link>.
        </li>
        <li>
          Many answers are in <Link href="/faq">Questions and answers</Link>.
        </li>
      </ul>
      <h2>Our company</h2>
      <p>{companyLine(company)}, Pakistan.</p>
    </PolicyPage>
  );
}
