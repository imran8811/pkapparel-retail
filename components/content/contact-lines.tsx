import type { Site } from "@/lib/site";

/** "+92 3 000-911-000" → "tel:+923000911000" */
const telHref = (phone: string) => `tel:${phone.replace(/[^\d+]/g, "")}`;

/** How to reach the shop, from Admin → Company & delivery: phone, WhatsApp and email, as links. */
export function ContactLines({ contact }: { contact: Site["contact"] }) {
  return (
    <ul>
      {contact.phone ? (
        <li>
          Phone: <a href={telHref(contact.phone)}>{contact.phone}</a>
        </li>
      ) : null}
      {contact.whatsapp ? (
        <li>
          WhatsApp:{" "}
          <a href={`https://wa.me/${contact.whatsapp}`} target="_blank" rel="noopener noreferrer">
            Message us on WhatsApp
          </a>
        </li>
      ) : null}
      {contact.email ? (
        <li>
          Email: <a href={`mailto:${contact.email}`}>{contact.email}</a>
        </li>
      ) : null}
    </ul>
  );
}

/** "PK Apparel, 12 Main Road, Lahore 54000": the company's name and address, as far as staff filled them in. */
export function companyLine(company: Site["company"]): string {
  return [company.legal_name || company.name, company.address, [company.city, company.postal_code].filter(Boolean).join(" ")].filter(Boolean).join(", ");
}
