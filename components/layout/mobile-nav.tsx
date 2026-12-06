"use client";

import { useState } from "react";
import Link from "next/link";
import { Menu } from "lucide-react";
import { Logo } from "@/components/brand/logo";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { categoryUrl, departmentUrl, STOCK_LINK, type ShopDepartment } from "@/lib/shop";

/** Slide-in menu for phones: each department with its categories, search, and the link to the stock website. */
export function MobileNav({ departments, className }: { departments: ShopDepartment[]; className?: string }) {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button variant="ghost" size="icon" aria-label="Open menu" className={className}>
          <Menu className="size-5" />
        </Button>
      </SheetTrigger>
      <SheetContent side="right" className="w-full gap-0 overflow-y-auto bg-cotton-50 p-0 sm:max-w-sm">
        <div className="border-b border-border px-5 py-4">
          <SheetTitle className="sr-only">Menu</SheetTitle>
          <SheetDescription className="sr-only">Shop by department and category</SheetDescription>
          <Logo markClassName="h-9" />
        </div>
        <nav aria-label="Mobile" className="grid gap-8 px-5 py-6">
          {departments.map((department) => (
            <section key={department.slug}>
              <Link href={departmentUrl(department.slug)} onClick={close} className="font-heading text-xl font-semibold">
                {department.name}
              </Link>
              <ul className="mt-3 flex flex-wrap gap-2">
                {department.categories.map((category) => (
                  <li key={category.slug}>
                    <Link
                      href={categoryUrl(department.slug, category.slug)}
                      onClick={close}
                      className="inline-block rounded-full bg-secondary px-3 py-1.5 text-sm transition-colors hover:bg-cotton-200"
                    >
                      {category.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ))}
          <Link href="/search" onClick={close} className="text-base font-medium">
            Search
          </Link>
          <a href={STOCK_LINK.href} onClick={close} className="-mt-4 text-base font-medium">
            {STOCK_LINK.label}
            <span className="block text-sm font-normal text-muted-foreground">{STOCK_LINK.description}</span>
          </a>
        </nav>
      </SheetContent>
    </Sheet>
  );
}
