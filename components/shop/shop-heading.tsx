import Link from "next/link";
import { Container } from "@/components/layout/container";
import { categoryUrl, departmentUrl, type ShopDepartment } from "@/lib/shop";
import { cn } from "@/lib/utils";

/** The title of a department or category page, with links to the department's categories. */
export function ShopHeading({ department, current, title }: { department: ShopDepartment; current?: string; title: string }) {
  return (
    <Container className="pt-10 pb-6 sm:pt-14">
      <nav aria-label="Breadcrumb" className="text-sm text-muted-foreground">
        <Link href="/" className="hover:text-foreground">
          Home
        </Link>
        {current ? (
          <>
            {" / "}
            <Link href={departmentUrl(department.slug)} className="hover:text-foreground">
              {department.name}
            </Link>
          </>
        ) : null}
      </nav>
      <h1 className="mt-3 text-3xl font-bold tracking-[-0.02em] sm:text-4xl">{title}</h1>
      {department.categories.length > 1 ? (
        <ul className="mt-6 flex flex-wrap gap-2">
          {[{ slug: undefined, name: "All" }, ...department.categories].map((category) => {
            const active = category.slug === current;
            return (
              <li key={category.slug ?? "all"}>
                <Link
                  href={category.slug ? categoryUrl(department.slug, category.slug) : departmentUrl(department.slug)}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "inline-block rounded-full border px-4 py-2 text-sm transition-colors",
                    active ? "border-denim-900 bg-denim-900 text-white" : "border-border bg-white hover:border-denim-300",
                  )}
                >
                  {category.name}
                </Link>
              </li>
            );
          })}
        </ul>
      ) : null}
    </Container>
  );
}
