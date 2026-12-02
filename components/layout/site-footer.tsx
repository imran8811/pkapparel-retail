import Link from "next/link";
import { cacheLife } from "next/cache";
import { LogoMark } from "@/components/brand/logo";
import { Container } from "@/components/layout/container";
import { NewsletterForm } from "@/components/layout/newsletter-form";
import { categoryUrl, departmentUrl, type ShopSections } from "@/lib/shop";
import type { Site } from "@/lib/site";

/** The year, cached for a day: reading the clock while a page is prerendered would break the build. */
async function CurrentYear() {
  "use cache";
  cacheLife("days");
  return <>{new Date().getFullYear()}</>;
}

/** Departments and categories, how to reach the shop, and the company's name. */
export function SiteFooter({ site, sections }: { site: Site; sections: ShopSections }) {
  const departments = sections.departments.filter((department) => department.product_count > 0);
  const { phone, whatsapp, email } = site.contact;

  return (
    <footer className="relative overflow-hidden bg-denim-900 text-cotton-50">
      <div aria-hidden className="absolute inset-0 twill-texture" />
      <Container className="relative grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-5">
        <div>
          <LogoMark className="h-12 w-auto text-white" />
          <p className="mt-4 max-w-xs text-sm text-cotton-50/70">Clothing from our own factory in Lahore, delivered across Pakistan.</p>
        </div>
        {departments.map((department) => (
          <nav key={department.slug} aria-label={department.name}>
            <Link href={departmentUrl(department.slug)} className="font-heading text-lg font-semibold">
              {department.name}
            </Link>
            <ul className="mt-3 grid gap-2 text-sm text-cotton-50/70">
              {department.categories.map((category) => (
                <li key={category.slug}>
                  <Link href={categoryUrl(department.slug, category.slug)} className="hover:text-white">
                    {category.name}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
        <nav aria-label="Help">
          <p className="font-heading text-lg font-semibold">Help</p>
          <ul className="mt-3 grid gap-2 text-sm text-cotton-50/70">
            {[
              { href: "/delivery", label: "Delivery" },
              { href: "/returns", label: "Returns and refunds" },
              { href: "/faq", label: "Questions and answers" },
              { href: "/account/orders", label: "Your orders" },
            ].map((link) => (
              <li key={link.href}>
                <Link href={link.href} className="hover:text-white">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        {phone || whatsapp || email ? (
          <div>
            <Link href="/contact" className="font-heading text-lg font-semibold">
              Contact us
            </Link>
            <ul className="mt-3 grid gap-2 text-sm text-cotton-50/70">
              {phone ? (
                <li>
                  <a href={`tel:${phone.replace(/[^\d+]/g, "")}`} className="hover:text-white">
                    {phone}
                  </a>
                </li>
              ) : null}
              {whatsapp ? (
                <li>
                  <a href={`https://wa.me/${whatsapp}`} target="_blank" rel="noopener noreferrer" className="hover:text-white">
                    WhatsApp
                  </a>
                </li>
              ) : null}
              {email ? (
                <li>
                  <a href={`mailto:${email}`} className="hover:text-white">
                    {email}
                  </a>
                </li>
              ) : null}
            </ul>
          </div>
        ) : null}
      </Container>
      <div className="relative border-t border-white/10">
        <Container className="grid gap-4 py-8 md:grid-cols-2 md:items-center">
          <div>
            <p className="font-heading text-lg font-semibold">New arrivals and offers by email</p>
            <p className="mt-1 text-sm text-cotton-50/70">Now and then, never more than you want. Unsubscribe with one click.</p>
          </div>
          <NewsletterForm />
        </Container>
      </div>
      <div className="relative border-t border-white/10">
        <Container className="flex flex-wrap items-center justify-between gap-3 py-5 text-xs text-cotton-50/55">
          <span>
            © <CurrentYear /> {site.company.name}
          </span>
          <span className="flex gap-4">
            <Link href="/privacy" className="hover:text-white">
              Privacy policy
            </Link>
            <Link href="/terms" className="hover:text-white">
              Terms and conditions
            </Link>
          </span>
        </Container>
      </div>
    </footer>
  );
}
