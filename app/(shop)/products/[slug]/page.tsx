import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Container } from "@/components/layout/container";
import { ProductCard } from "@/components/shop/product-card";
import { ProductDetails } from "@/components/shop/product-details";
import { ProductReviews } from "@/components/shop/product-reviews";
import { ProductView } from "@/components/shop/product-view";
import { JsonLd } from "@/components/seo/json-ld";
import { getProduct, getProducts } from "@/lib/catalog";
import { getSite } from "@/lib/site";
import { productBreadcrumbJsonLd, productJsonLd } from "@/lib/structured-data";
import { mediaSrc } from "@/lib/media";
import { categoryTitle, categoryUrl, departmentUrl, productUrl } from "@/lib/shop";

export const ensureStatic = "navigation";
export const instant = false;

/** Every product the shop shows. With none yet, one address that is not a product (it shows "not found"). */
export async function generateStaticParams() {
  const products = await getProducts();
  return products.length > 0 ? products.map((product) => ({ slug: product.slug })) : [{ slug: "none-yet" }];
}

export async function generateMetadata({ params }: PageProps<"/products/[slug]">): Promise<Metadata> {
  const product = await getProduct((await params).slug);
  if (!product) return {};
  const image = product.colors[0]?.images[0];
  const description = product.description.replace(/\s+/g, " ").trim().slice(0, 160) || `${product.name} by PK Apparel, delivered across Pakistan.`;
  return {
    title: product.name,
    description,
    alternates: { canonical: productUrl(product.slug) },
    openGraph: { title: product.name, description, url: productUrl(product.slug), images: image ? [{ url: mediaSrc(image.path) }] : undefined },
  };
}

export default async function ProductPage({ params }: PageProps<"/products/[slug]">) {
  const [product, site] = await Promise.all([params.then(({ slug }) => getProduct(slug)), getSite()]);
  if (!product) notFound();
  const label = categoryTitle(product.department, product.category);

  return (
    <>
      <JsonLd data={productJsonLd(product, site.delivery)} />
      <JsonLd data={productBreadcrumbJsonLd(product)} />
      <Container className="pt-6 pb-14 sm:pt-8">
        <nav aria-label="Breadcrumb" className="mb-6 text-sm text-muted-foreground">
          <Link href="/" className="hover:text-foreground">
            Home
          </Link>
          {" / "}
          <Link href={departmentUrl(product.department.slug)} className="hover:text-foreground">
            {product.department.name}
          </Link>
          {" / "}
          <Link href={categoryUrl(product.department.slug, product.category.slug)} className="hover:text-foreground">
            {product.category.name}
          </Link>
        </nav>
        <ProductView product={product} label={label} delivery={site.delivery} />
      </Container>
      <ProductDetails product={product} />
      <ProductReviews product={product} />
      {product.related.length > 0 ? (
        <section className="border-t border-border py-14 sm:py-16">
          <Container>
            <h2 className="text-2xl font-bold tracking-tight">You may also like</h2>
            <ul className="mt-8 grid grid-cols-2 gap-x-4 gap-y-8 sm:gap-x-6 md:grid-cols-4">
              {product.related.map((related) => (
                <li key={related.slug}>
                  <ProductCard product={related} />
                </li>
              ))}
            </ul>
          </Container>
        </section>
      ) : null}
    </>
  );
}
