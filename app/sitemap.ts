import type { MetadataRoute } from "next";
import { getProducts, getSections } from "@/lib/catalog";
import { siteUrl } from "@/lib/seo";
import { categoryUrl, departmentUrl, productUrl } from "@/lib/shop";

/** Every page search engines should know: the home page, departments, categories, products and the information pages. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [sections, products] = await Promise.all([getSections(), getProducts()]);
  const url = (path: string) => `${siteUrl}${path}`;

  return [
    { url: url("/"), changeFrequency: "daily", priority: 1 },
    ...sections.departments
      .filter((department) => department.product_count > 0)
      .flatMap((department) => [
        { url: url(departmentUrl(department.slug)), changeFrequency: "daily" as const, priority: 0.8 },
        ...department.categories.map((category) => ({ url: url(categoryUrl(department.slug, category.slug)), changeFrequency: "daily" as const, priority: 0.7 })),
      ]),
    ...products.map((product) => ({ url: url(productUrl(product.slug)), changeFrequency: "weekly" as const, priority: 0.6 })),
    ...["/delivery", "/returns", "/faq", "/contact", "/privacy", "/terms"].map((path) => ({ url: url(path), changeFrequency: "monthly" as const, priority: 0.3 })),
  ];
}
