import Link from "next/link";
import { ArrowRight } from "lucide-react";
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from "@/components/ui/navigation-menu";
import { categoryUrl, departmentUrl, type ShopDepartment } from "@/lib/shop";

const triggerClass = "bg-transparent text-[15px] text-foreground/80 hover:text-foreground data-open:text-foreground";

/** Desktop menu: each department with products opens a list of its categories. */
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
      </NavigationMenuList>
    </NavigationMenu>
  );
}
