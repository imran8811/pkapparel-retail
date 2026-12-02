import type { ReactNode } from "react";
import Link from "next/link";
import { Container } from "@/components/layout/container";
import { cn } from "@/lib/utils";

/** Links between the shop's information pages, shown under each of them. */
export const INFO_PAGES = [
  { href: "/delivery", label: "Delivery" },
  { href: "/returns", label: "Returns and refunds" },
  { href: "/faq", label: "Questions and answers" },
  { href: "/contact", label: "Contact us" },
  { href: "/privacy", label: "Privacy policy" },
  { href: "/terms", label: "Terms and conditions" },
] as const;

/** When the policies were last changed (shown on each page). */
export const POLICIES_UPDATED = "2 December 2026";

/** An information page: its title, an introduction, the text (headings, paragraphs, lists) and links to the others. */
export function PolicyPage({ title, intro, updated = true, current, children }: { title: string; intro?: ReactNode; updated?: boolean; current: string; children: ReactNode }) {
  return (
    <section className="py-12 sm:py-16">
      <Container className="max-w-3xl">
        <h1 className="text-3xl font-bold tracking-[-0.02em] sm:text-4xl">{title}</h1>
        {intro ? <p className="mt-4 text-lg leading-relaxed text-foreground/80">{intro}</p> : null}
        {updated ? <p className="mt-3 text-sm text-muted-foreground">Last updated {POLICIES_UPDATED}</p> : null}
        <div
          className={cn(
            "mt-10 grid gap-4 leading-relaxed text-foreground/85",
            "[&_h2]:mt-6 [&_h2]:text-xl [&_h2]:font-semibold [&_h2]:tracking-tight [&_h2]:text-foreground",
            "[&_ul]:grid [&_ul]:list-disc [&_ul]:gap-2 [&_ul]:pl-6 [&_ol]:grid [&_ol]:list-decimal [&_ol]:gap-2 [&_ol]:pl-6",
            "[&_a]:font-medium [&_a]:text-denim-700 [&_a]:underline-offset-2 hover:[&_a]:underline [&_strong]:text-foreground",
          )}
        >
          {children}
        </div>
        <nav aria-label="Information" className="mt-14 border-t pt-6">
          <ul className="flex flex-wrap gap-x-5 gap-y-2 text-sm">
            {INFO_PAGES.filter((page) => page.href !== current).map((page) => (
              <li key={page.href}>
                <Link href={page.href} className="text-muted-foreground hover:text-foreground">
                  {page.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </Container>
    </section>
  );
}
