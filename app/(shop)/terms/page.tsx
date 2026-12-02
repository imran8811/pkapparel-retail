import type { Metadata } from "next";
import Link from "next/link";
import { companyLine, ContactLines } from "@/components/content/contact-lines";
import { PolicyPage } from "@/components/content/policy-page";
import { getSite } from "@/lib/site";

export const metadata: Metadata = {
  title: "Terms and conditions",
  description: "The terms for using PK Apparel's online shop and ordering from it.",
  alternates: { canonical: "/terms" },
};

export default async function TermsPage() {
  const { company, contact } = await getSite();

  return (
    <PolicyPage current="/terms" title="Terms and conditions" intro="These terms apply when you use our online shop and when you order from it. Please read them before you order.">
      <h2>Who we are</h2>
      <p>This shop is run by {companyLine(company)}, Pakistan (&ldquo;we&rdquo;, &ldquo;us&rdquo;). By using the shop or placing an order, you agree to these terms.</p>

      <h2>Your account</h2>
      <p>
        You do not need an account to order. If you create one, please give accurate details and keep your password to yourself: you are responsible for what is done with your account. We may block accounts that are used to misuse the shop.
      </p>

      <h2>Products and prices</h2>
      <ul>
        <li>Prices are in Pakistani rupees and are the full price of the piece. The delivery charge, if any, is shown in your cart and at checkout before you order.</li>
        <li>We take care to show our products accurately, but colours can look slightly different on different screens. Please use the size guide on each product&apos;s page.</li>
        <li>We may change prices and products at any time. The price you pay is the one shown when you place your order.</li>
      </ul>

      <h2>Orders</h2>
      <ul>
        <li>Your order is placed when you see its confirmation page, and we email you its details.</li>
        <li>
          We may cancel an order, for example when a piece is no longer available, a price was shown in error, the address cannot be reached, or we suspect misuse. If we cancel your order, we tell you, and there is nothing to pay.
        </li>
        <li>You can cancel an order from its page until we pack it.</li>
      </ul>

      <h2>Payment</h2>
      <p>All orders are paid in cash on delivery: you pay the courier the full amount of your order when it arrives.</p>

      <h2>Delivery, returns and refunds</h2>
      <p>
        See <Link href="/delivery">Delivery</Link> and <Link href="/returns">Returns and refunds</Link>. They are part of these terms.
      </p>

      <h2>Discount codes</h2>
      <ul>
        <li>One code can be used per order. A code cannot be exchanged for cash.</li>
        <li>A code may have conditions, such as a minimum order, the days it can be used, how often it can be used, or whether it applies to pieces already on sale. Your cart tells you if a condition is not met.</li>
        <li>We may end a code at any time, and may cancel orders that misuse codes.</li>
      </ul>

      <h2>Reviews</h2>
      <p>
        Only customers who received a product can review it. Reviews must be honest and about the product, and must not contain offensive content, advertising or other people&apos;s personal information. We may hide reviews that break these rules. By posting a review, you allow us to show it and its photos in our shop.
      </p>

      <h2>Emails</h2>
      <p>
        We email you about your orders and your account. We send our newsletter only if you subscribe and confirm, and you can unsubscribe at any time.
      </p>

      <h2>Our content</h2>
      <p>The photos, texts, logo and design of this shop belong to {company.name}. Please do not copy or reuse them without our permission.</p>

      <h2>Our responsibility</h2>
      <p>
        We do our best to keep the shop available and its information correct. We are not responsible for losses that are not a foreseeable result of our failing to follow these terms. Nothing in these terms limits the rights you have by law.
      </p>

      <h2>Law</h2>
      <p>These terms are governed by the laws of Pakistan. Any dispute is for the courts of {company.city || "Lahore"}.</p>

      <h2>Changes to these terms</h2>
      <p>We may update these terms. The terms in force when you place an order apply to that order.</p>

      <h2>Contact us</h2>
      <ContactLines contact={contact} />
    </PolicyPage>
  );
}
