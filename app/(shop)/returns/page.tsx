import type { Metadata } from "next";
import Link from "next/link";
import { ContactLines } from "@/components/content/contact-lines";
import { PolicyPage } from "@/components/content/policy-page";
import { getSite } from "@/lib/site";

export const metadata: Metadata = {
  title: "Returns and refunds",
  description: "Return pieces within 7 days of delivery. Refunds are paid by JazzCash or Easypaisa.",
  alternates: { canonical: "/returns" },
};

export default async function ReturnsPage() {
  const { contact } = await getSite();

  return (
    <PolicyPage current="/returns" title="Returns and refunds" intro="Not the right fit? You can return pieces within 7 days of delivery, and we refund you by JazzCash or Easypaisa.">
      <h2>What you can return</h2>
      <ul>
        <li>Any piece of your order, within <strong>7 days of delivery</strong>.</li>
        <li>Pieces must be unworn, unwashed and undamaged, with their original tags. We cannot accept pieces that were worn, washed, altered or damaged after delivery.</li>
        <li>Pieces bought on sale or with a discount code can be returned in the same way.</li>
      </ul>

      <h2>How to return pieces</h2>
      <ol>
        <li>
          Open your order&apos;s page: use the link in your order emails, or go to <Link href="/account/orders">Your account → Orders</Link>.
        </li>
        <li>Choose <strong>Return pieces</strong>, select the pieces and tell us why, and give the JazzCash or Easypaisa mobile number and account name for your refund.</li>
        <li>We check your request, usually within 1 to 2 working days, and email you how to send the pieces back.</li>
        <li>Pack the pieces with your order number inside the parcel and send them with any courier.</li>
        <li>When they arrive, we check them and send your refund.</li>
      </ol>

      <h2>Refunds</h2>
      <ul>
        <li>
          Refunds are paid by <strong>JazzCash or Easypaisa</strong> to the mobile account you give, usually within 3 to 5 working days after the pieces reach us. We email you when the refund is sent, with its transaction ID.
        </li>
        <li>We refund what you paid for the returned pieces, after any discount code.</li>
        <li>The delivery charge and the cost of sending pieces back are not refunded, unless the piece was faulty or not what you ordered.</li>
      </ul>

      <h2>Faulty or wrong pieces</h2>
      <p>
        If a piece arrives faulty, or is not what you ordered, please tell us within 7 days of delivery, with a photo if you can. We refund the piece, the delivery charge and the cost of sending it back.
      </p>

      <h2>Exchanges</h2>
      <p>
        We do not exchange pieces directly. For another size or colour, return the piece and place a new order: popular sizes sell out quickly, so ordering the new one first is the safest way to get it.
      </p>

      <h2>Cancelling before delivery</h2>
      <p>
        You can cancel an order from its page until we pack it; after that, please contact us. If you refuse a parcel at the door, it comes back to us and there is nothing to pay.
      </p>

      <h2>Questions</h2>
      <p>Please include your order number so we can help you quickly.</p>
      <ContactLines contact={contact} />
    </PolicyPage>
  );
}
