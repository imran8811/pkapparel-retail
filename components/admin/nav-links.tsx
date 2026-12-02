"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BarChart3Icon,
  FolderTreeIcon,
  ImageIcon,
  MailIcon,
  MessageSquareTextIcon,
  TicketPercentIcon,
  LayoutDashboardIcon,
  ReceiptTextIcon,
  RulerIcon,
  SettingsIcon,
  ShieldCheckIcon,
  ShirtIcon,
  Undo2Icon,
  UserIcon,
  UsersIcon,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";

type NavItem = { href: string; label: string; icon: LucideIcon };

const SECTIONS: { title?: string; items: NavItem[] }[] = [
  { items: [{ href: "/admin", label: "Dashboard", icon: LayoutDashboardIcon }] },
  {
    title: "Sales",
    items: [
      { href: "/admin/orders", label: "Orders", icon: ReceiptTextIcon },
      { href: "/admin/returns", label: "Returns", icon: Undo2Icon },
      { href: "/admin/customers", label: "Customers", icon: UsersIcon },
      { href: "/admin/reports", label: "Reports", icon: BarChart3Icon },
    ],
  },
  {
    title: "Marketing",
    items: [
      { href: "/admin/discounts", label: "Discount codes", icon: TicketPercentIcon },
      { href: "/admin/banners", label: "Banners", icon: ImageIcon },
      { href: "/admin/newsletter", label: "Newsletter", icon: MailIcon },
      { href: "/admin/reviews", label: "Reviews", icon: MessageSquareTextIcon },
    ],
  },
  {
    title: "Catalog",
    items: [
      { href: "/admin/products", label: "Products", icon: ShirtIcon },
      { href: "/admin/categories", label: "Categories", icon: FolderTreeIcon },
      { href: "/admin/size-charts", label: "Size charts", icon: RulerIcon },
    ],
  },
  {
    title: "Settings",
    items: [
      { href: "/admin/settings", label: "Company & delivery", icon: SettingsIcon },
      { href: "/admin/staff", label: "Staff accounts", icon: ShieldCheckIcon },
      { href: "/admin/account", label: "My account", icon: UserIcon },
    ],
  },
];

export function NavLinks({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  // The most specific item for the address: its own page or a page below it, the longest match first.
  const current = SECTIONS.flatMap((section) => section.items)
    .filter((item) => (item.href === "/admin" ? pathname === "/admin" : pathname === item.href || pathname.startsWith(`${item.href}/`)))
    .sort((a, b) => b.href.length - a.href.length)[0]?.href;

  return (
    <nav aria-label="Admin" className="grid gap-5">
      {SECTIONS.map((section, index) => (
        <div key={section.title ?? index} className="grid gap-0.5">
          {section.title ? (
            <p className="px-3 pb-1 font-mono text-[10px] tracking-[0.2em] text-cotton-50/60 uppercase">{section.title}</p>
          ) : null}
          {section.items.map((item) => {
            const active = item.href === current;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onNavigate}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex items-center gap-3 rounded-lg px-3 py-2 text-sm text-cotton-50/75 transition-colors hover:bg-white/8 hover:text-white",
                  active && "bg-white/12 text-white shadow-[inset_3px_0_0_var(--color-stitch-500)]",
                )}
              >
                <item.icon className="size-4 shrink-0" />
                {item.label}
              </Link>
            );
          })}
        </div>
      ))}
    </nav>
  );
}
