import type { ReactNode } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { ChevronDown } from "lucide-react";
import { PolicyPage } from "@/components/content/policy-page";
import { formatPrice } from "@/lib/format";
import { getSite, type Site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Questions and answers",
  description: "Ordering, cash on delivery, delivery times and charges, tracking, returns, refunds and sizes at PK Apparel.",
  alternates: { canonical: "/faq" },
};

function deliveryAnswer(delivery: Site["delivery"]): string {
  if (delivery.fee_paisa === 0) return "Delivery is free on every order.";
  return `Delivery costs ${formatPrice(delivery.fee_paisa)} per order${delivery.free_over_paisa !== null ? `, and is free on orders of ${formatPrice(delivery.free_over_paisa)} or more (after any discount code)` : ""}.`;
}

export default async function FaqPage() {
  const { delivery, contact } = await getSite();
  const groups: { title: string; items: { question: string; answer: ReactNode }[] }[] = [
    {
      title: "Ordering and payment",
      items: [
        { question: "Do I need an account to order?", answer: "No. You can order as a guest with your email address. An account keeps your addresses and orders together, and lets you save a wishlist." },
        { question: "How do I pay?", answer: "Cash on delivery: you pay the courier in cash when your order arrives. We do not take card or online payments at the moment." },
        { question: "How do I use a discount code?", answer: "Type it in your cart and choose Apply. The cart shows what it takes off, or why it cannot be used." },
      ],
    },
    {
      title: "Delivery",
      items: [
        { question: "What does delivery cost?", answer: deliveryAnswer(delivery) },
        { question: "How long does delivery take?", answer: "Orders are usually handed to the courier within 1 to 2 working days, and arrive 2 to 5 working days after that, depending on your city." },
        { question: "How can I track my order?", answer: "When your order ships, we email you the courier's name and tracking number. Your order's page, linked in your order emails, shows every step." },
        { question: "Can I change or cancel my order?", answer: "You can cancel it from its page until we pack it. To change the address or anything else, contact us as soon as possible." },
      ],
    },
    {
      title: "Returns and refunds",
      items: [
        {
          question: "Can I return something?",
          answer: (
            <>
              Yes, within 7 days of delivery, if the pieces are unworn and unwashed with their tags. Start from your order&apos;s page. See <Link href="/returns">Returns and refunds</Link>.
            </>
          ),
        },
        { question: "How do I get my money back?", answer: "We send refunds by JazzCash or Easypaisa to the mobile account you give us, usually within 3 to 5 working days after your return reaches us." },
        { question: "Can I exchange for another size?", answer: "We do not exchange pieces directly: return the piece and place a new order for the size you need." },
      ],
    },
    {
      title: "Sizes and products",
      items: [
        { question: "How do I find my size?", answer: "Each product's page has a size guide with measurements. If you are between sizes, contact us and we will help." },
        { question: "A size is sold out. Will it come back?", answer: "Choose the size on the product's page and leave your email under “Email me when it's back”: we email you once it is in stock again." },
      ],
    },
  ];

  return (
    <PolicyPage current="/faq" title="Questions and answers" updated={false}>
      {groups.map((group) => (
        <div key={group.title} className="grid gap-3">
          <h2>{group.title}</h2>
          {group.items.map((item) => (
            <details key={item.question} className="group rounded-2xl border border-border bg-white px-5 py-4 open:pb-5">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-medium text-foreground [&::-webkit-details-marker]:hidden">
                {item.question}
                <ChevronDown aria-hidden className="size-4 shrink-0 text-muted-foreground transition-transform group-open:rotate-180" />
              </summary>
              <p className="mt-3">{item.answer}</p>
            </details>
          ))}
        </div>
      ))}
      <h2>Still have a question?</h2>
      <p>
        <Link href="/contact">Contact us</Link>
        {contact.phone ? ` by phone or WhatsApp on ${contact.phone}` : ""}
        {contact.email ? `${contact.phone ? ", or" : " by"} email at ${contact.email}` : ""}.
      </p>
    </PolicyPage>
  );
}
