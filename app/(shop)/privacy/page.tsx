import type { Metadata } from "next";
import { companyLine, ContactLines } from "@/components/content/contact-lines";
import { PolicyPage } from "@/components/content/policy-page";
import { getSite } from "@/lib/site";

export const metadata: Metadata = {
  title: "Privacy policy",
  description: "What personal information PK Apparel's online shop collects, why, who it is shared with, and your choices.",
  alternates: { canonical: "/privacy" },
};

export default async function PrivacyPage() {
  const { company, contact } = await getSite();

  return (
    <PolicyPage current="/privacy" title="Privacy policy" intro="This policy explains what personal information our online shop collects, how we use it, and the choices you have.">
      <h2>Who we are</h2>
      <p>
        This shop is run by {companyLine(company)}, Pakistan (&ldquo;we&rdquo;, &ldquo;us&rdquo;). For any question about your information, contact us using the details at the end of this page.
      </p>

      <h2>What we collect</h2>
      <ul>
        <li>
          <strong>Your account:</strong> your name, email address and password. We never see or keep your password itself, only a secure hash of it.
        </li>
        <li>
          <strong>Your orders:</strong> the name, mobile number and delivery address you give, what you ordered, and the email address the order confirmation goes to.
        </li>
        <li>
          <strong>Returns:</strong> the pieces you return, your reason, and the JazzCash or Easypaisa mobile number and account name for your refund.
        </li>
        <li>
          <strong>Reviews:</strong> the rating, text and photos you post.
        </li>
        <li>
          <strong>Emails you ask for:</strong> your email address if you subscribe to our newsletter or ask to be told when a size is back in stock.
        </li>
        <li>
          <strong>Technical information:</strong> your IP address, used to protect the shop against misuse, and information about how the shop is used (see Cookies below).
        </li>
      </ul>

      <h2>How we use it</h2>
      <ul>
        <li>To take, pack and deliver your orders, and to collect payment on delivery.</li>
        <li>To email you about your orders, returns and refunds, and about your account (for example to confirm your email address).</li>
        <li>To send refunds to the account you give us.</li>
        <li>To send our newsletter, only if you subscribed and confirmed, and back-in-stock emails you asked for.</li>
        <li>To keep the shop secure and prevent fraud and misuse.</li>
        <li>To understand how the shop is used, so we can improve it.</li>
      </ul>

      <h2>Who we share it with</h2>
      <ul>
        <li>
          <strong>Couriers</strong> receive your name, mobile number, delivery address and the amount to collect, to deliver your order.
        </li>
        <li>
          <strong>JazzCash or Easypaisa</strong> process the refunds we send.
        </li>
        <li>
          <strong>Our service providers</strong> host the shop and send its emails on our behalf, and may only use your information for that.
        </li>
        <li>
          <strong>Google Analytics</strong> receives information about how the shop is used (see Cookies below).
        </li>
      </ul>
      <p>We do not sell your personal information. We may share it when the law requires us to.</p>

      <h2>Reviews</h2>
      <p>Reviews are public: they show on the product&apos;s page with your first name and the initial of your last name, and any photos you add.</p>

      <h2>Cookies</h2>
      <ul>
        <li>
          <strong>Necessary cookies</strong> keep you logged in, remember your cart, and show your login state and cart in the header. The shop cannot work without them.
        </li>
        <li>
          <strong>Analytics cookies</strong> from Google Analytics tell us how many people visit, which pages they view and what they buy. They do not tell us who you are.
        </li>
      </ul>
      <p>You can block or delete cookies in your browser&apos;s settings, but the cart and login will not work without the necessary ones.</p>

      <h2>How long we keep it</h2>
      <ul>
        <li>Your account, until you ask us to delete it.</li>
        <li>Orders and returns, for as long as we need them for our records and the law requires.</li>
        <li>Newsletter sign-ups that were never confirmed, 30 days; a guest&apos;s cart, 30 days after it was last used.</li>
        <li>Back-in-stock requests, until we have emailed you (for at most a year).</li>
      </ul>

      <h2>How we protect it</h2>
      <p>The shop uses an encrypted connection (HTTPS), passwords are stored only as secure hashes, and only our staff can open the shop&apos;s admin.</p>

      <h2>Your choices</h2>
      <ul>
        <li>You can see and change your details and addresses in your account.</li>
        <li>You can unsubscribe from our newsletter at any time with the link in every newsletter.</li>
        <li>You can ask us for a copy of your information, or to correct or delete it. We may keep what we need for orders and records the law requires.</li>
      </ul>

      <h2>Children</h2>
      <p>Our shop is meant for adults. If you are under 18, please order with the permission of a parent or guardian.</p>

      <h2>Changes to this policy</h2>
      <p>We may update this policy. The date at the top shows when it last changed.</p>

      <h2>Contact us</h2>
      <ContactLines contact={contact} />
    </PolicyPage>
  );
}
