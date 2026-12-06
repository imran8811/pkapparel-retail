import Link from "next/link";
import { ArrowRight } from "lucide-react";
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
  navigationMenuTriggerStyle,
} from "@/components/ui/navigation-menu";
import { categoryUrl, departmentUrl, STOCK_LINK, type ShopDepartment } from "@/lib/shop";
import { cn } from "@/lib/utils";

const triggerClass = "bg-transparent text-[15px] text-foreground/80 hover:text-foreground data-open:text-foreground";

/** Desktop menu: each department with products opens a list of its categories; then the link to the stock website. */
export function MainNav({ departments, className }: { departments: ShopDepartment[]; className?: string }) {
  return (
    <NavigationMenu className={className}>
      <NavigationMenuList className="gap-0.5">
        {departments.map((department) => (
          <NavigationMenuItem key={department.slug}>
            <NavigationMenuTrigger className={triggerClass}>{department.name}</NavigationMenuTrigger>
            <NavigationMenuContent>
              <ul className="grid w-64 gap-0.5 p-2">
                {department.categories.map((category) => (
                  <li key={category.slug}>
                    <NavigationMenuLink asChild className="px-3 py-2">
                      <Link href={categoryUrl(department.slug, category.slug)}>{category.name}</Link>
                    </NavigationMenuLink>
                  </li>
                ))}
                <li className="mt-1 border-t border-border pt-1">
                  <NavigationMenuLink asChild className="flex-row items-center justify-between px-3 py-2 font-medium text-denim-700">
                    <Link href={departmentUrl(department.slug)}>
                      All {department.name.toLowerCase()} <ArrowRight className="size-3.5" />
                    </Link>
                  </NavigationMenuLink>
                </li>
              </ul>
            </NavigationMenuContent>
          </NavigationMenuItem>
        ))}
        <NavigationMenuItem>
          <NavigationMenuLink asChild className={cn(navigationMenuTriggerStyle(), triggerClass)}>
            <a href={STOCK_LINK.href} title={STOCK_LINK.description}>
              {STOCK_LINK.label}
            </a>
          </NavigationMenuLink>
        </NavigationMenuItem>
      </NavigationMenuList>
    </NavigationMenu>
  );
}
