import Link from "next/link";
import { SearchIcon } from "lucide-react";
import { Logo } from "@/components/brand/logo";
import { AccountLink, CartLink } from "@/components/layout/account-links";
import { Container } from "@/components/layout/container";
import { MainNav } from "@/components/layout/main-nav";
import { MobileNav } from "@/components/layout/mobile-nav";
import { Button } from "@/components/ui/button";
import type { ShopSections } from "@/lib/shop";

/** Sticky header: logo, the departments with their categories, search, the account and the cart. */
export function SiteHeader({ sections }: { sections: ShopSections }) {
  const departments = sections.departments.filter((department) => department.product_count > 0);

  return (
    <header className="sticky top-0 z-40 border-b border-border/80 bg-cotton-50/85 backdrop-blur-md supports-[backdrop-filter]:bg-cotton-50/70">
      <Container className="flex h-16 items-center gap-4">
        <Logo markClassName="h-9" />
        <MainNav departments={departments} className="ml-6 hidden md:flex" />
        <div className="ml-auto flex items-center gap-1">
          <Button asChild variant="ghost" size="icon" aria-label="Search">
            <Link href="/search">
              <SearchIcon className="size-5" />
            </Link>
          </Button>
          <AccountLink />
          <CartLink />
          <MobileNav departments={departments} className="md:hidden" />
        </div>
      </Container>
    </header>
  );
}
