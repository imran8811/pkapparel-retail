import type { Metadata } from "next";
import Link from "next/link";
import { ContactLines } from "@/components/content/contact-lines";
import { PolicyPage } from "@/components/content/policy-page";
import { formatPrice } from "@/lib/format";
import { getSite } from "@/lib/site";

export const metadata: Metadata = {
  title: "Delivery",
  description: "Delivery across Pakistan by courier, cash on delivery: charges, times, tracking and what happens at your door.",
  alternates: { canonical: "/delivery" },
};

export default async function DeliveryPage() {
  const { delivery, contact } = await getSite();
  const fee = formatPrice(delivery.fee_paisa);

  return (
    <PolicyPage current="/delivery" title="Delivery" intro="We deliver across Pakistan by courier, and you pay in cash when your order arrives.">
      <h2>Where we deliver</h2>
      <p>We deliver to addresses everywhere in Pakistan that our courier partners reach. Please give a complete address and a mobile number on which the courier can reach you.</p>

      <h2>Delivery charges</h2>
      {delivery.fee_paisa === 0 ? (
        <p>Delivery is free on every order.</p>
      ) : (
        <p>
          Delivery costs <strong>{fee}</strong> per order
          {delivery.free_over_paisa !== null ? (
            <>
              , and is <strong>free on orders of {formatPrice(delivery.free_over_paisa)} or more</strong> (counted after any discount code)
            </>
          ) : null}
          . Your cart and checkout show the delivery charge before you place your order.
        </p>
      )}

      <h2>Paying on delivery</h2>
      <p>
        Every order is <strong>cash on delivery</strong>: you pay the courier the total shown in your order when the parcel arrives. Please keep the amount ready; couriers cannot take cards or give change for large notes.
      </p>

      <h2>When your order arrives</h2>
      <ul>
        <li>Orders are usually packed and handed to the courier within 1 to 2 working days.</li>
        <li>Delivery usually takes 2 to 5 working days after that, depending on your city. Remote areas, sale periods and public holidays such as Eid can take longer.</li>
        <li>When your order ships, we email you the courier&apos;s name and the tracking number. Your order&apos;s page shows where it is at every step.</li>
      </ul>

      <h2>At your door</h2>
      <p>
        Please check that the parcel is sealed and undamaged before you accept it. If it is open or damaged, you may refuse it and contact us. If something is wrong with what is inside, see{" "}
        <Link href="/returns">Returns and refunds</Link>.
      </p>

      <h2>If you are not available</h2>
      <p>
        The courier will try to reach you on the phone number in your order. If the parcel cannot be delivered, it comes back to us and the order is cancelled: there is nothing to pay. You are welcome to place a new order.
      </p>

      <h2>Changing or cancelling an order</h2>
      <p>
        You can cancel your order from its page until we pack it. To change the address or anything else, please contact us as soon as possible: we can make changes until the order is handed to the courier.
      </p>

      <h2>Questions</h2>
      <p>Please include your order number (for example PK-261202-4821) so we can help you quickly.</p>
      <ContactLines contact={contact} />
    </PolicyPage>
  );
}
