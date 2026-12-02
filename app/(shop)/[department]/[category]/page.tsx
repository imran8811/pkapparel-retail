import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Container } from "@/components/layout/container";
import { ProductBrowser } from "@/components/shop/product-browser";
import { ShopHeading } from "@/components/shop/shop-heading";
import { getProducts, getSections } from "@/lib/catalog";
import { categoryTitle, categoryUrl, findDepartment, type ShopSections } from "@/lib/shop";

export const ensureStatic = "navigation";
export const instant = false;

/**
 * Every category with products in a department. With none yet, one address that is not a page, so the build still
 * has a page to check (it shows "not found"); the real ones are made on their first visit.
 */
export async function generateStaticParams() {
  const { departments } = await getSections();
  const params = departments.flatMap((department) => department.categories.map((category) => ({ department: department.slug, category: category.slug })));
  return params.length > 0 ? params : [{ department: departments[0]?.slug ?? "shop", category: "none-yet" }];
}

function find(sections: ShopSections, departmentSlug: string, categorySlug: string) {
  const department = findDepartment(sections, departmentSlug);
  const category = department?.categories.find((c) => c.slug === categorySlug);
  return department && category ? { department, category } : null;
}

export async function generateMetadata({ params }: PageProps<"/[department]/[category]">): Promise<Metadata> {
  const { department, category } = await params;
  const found = find(await getSections(), department, category);
  if (!found) return {};
  const title = categoryTitle(found.department, found.category);
  return {
    title,
    description: `Shop ${title.toLowerCase()} by PK Apparel, delivered across Pakistan.`,
    alternates: { canonical: categoryUrl(found.department.slug, found.category.slug) },
  };
}

export default async function CategoryPage({ params }: PageProps<"/[department]/[category]">) {
  const { department: departmentSlug, category: categorySlug } = await params;
  const found = find(await getSections(), departmentSlug, categorySlug);
  if (!found) notFound();
  const products = await getProducts({ department: departmentSlug, category: categorySlug });

  return (
    <>
      <ShopHeading department={found.department} current={found.category.slug} title={categoryTitle(found.department, found.category)} />
      <Container className="pb-20">
        <ProductBrowser products={products} />
      </Container>
    </>
  );
}
