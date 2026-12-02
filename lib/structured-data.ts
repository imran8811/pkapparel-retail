import { mediaSrc } from "@/lib/media";
import { siteUrl } from "@/lib/seo";
import { categoryUrl, departmentUrl, productUrl, type Product } from "@/lib/shop";
import type { Site } from "@/lib/site";

/*
 * Structured data (schema.org JSON-LD) for search engines: products with their price, stock, rating, reviews,
 * delivery and returns; breadcrumbs; the organisation; and the site's search.
 */

type JsonLd = Record<string, unknown>;

export function absoluteUrl(path: string): string {
  return `${siteUrl}${path.startsWith("/") ? path : `/${path}`}`;
}

export function productJsonLd(product: Product, delivery: Site["delivery"]): JsonLd {
  const images = product.colors.flatMap((color) => color.images).slice(0, 6);
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.description.replace(/\s+/g, " ").trim().slice(0, 5000) || undefined,
    image: images.map((image) => absoluteUrl(mediaSrc(image.path))),
    sku: product.slug,
    brand: { "@type": "Brand", name: "PK Apparel" },
    category: `${product.department.name} > ${product.category.name}`,
    offers: {
      "@type": "Offer",
      url: absoluteUrl(productUrl(product.slug)),
      priceCurrency: "PKR",
      price: String(product.price_paisa / 100),
      availability: product.sold_out ? "https://schema.org/OutOfStock" : "https://schema.org/InStock",
      itemCondition: "https://schema.org/NewCondition",
      shippingDetails: {
        "@type": "OfferShippingDetails",
        shippingRate: { "@type": "MonetaryAmount", value: delivery.fee_paisa / 100, currency: "PKR" },
        shippingDestination: { "@type": "DefinedRegion", addressCountry: "PK" },
        deliveryTime: {
          "@type": "ShippingDeliveryTime",
          handlingTime: { "@type": "QuantitativeValue", minValue: 1, maxValue: 2, unitCode: "DAY" },
          transitTime: { "@type": "QuantitativeValue", minValue: 2, maxValue: 5, unitCode: "DAY" },
        },
      },
      hasMerchantReturnPolicy: {
        "@type": "MerchantReturnPolicy",
        applicableCountry: "PK",
        returnPolicyCategory: "https://schema.org/MerchantReturnFiniteReturnWindow",
        merchantReturnDays: 7,
        returnMethod: "https://schema.org/ReturnByMail",
        returnFees: "https://schema.org/ReturnFeesCustomerResponsibility",
      },
    },
    aggregateRating: product.rating
      ? { "@type": "AggregateRating", ratingValue: product.rating.average, reviewCount: product.rating.count, bestRating: 5, worstRating: 1 }
      : undefined,
    review: product.reviews.length
      ? product.reviews.slice(0, 5).map((review) => ({
          "@type": "Review",
          author: { "@type": "Person", name: review.author },
          datePublished: review.created_at.slice(0, 10),
          name: review.title ?? undefined,
          reviewBody: review.body,
          reviewRating: { "@type": "Rating", ratingValue: review.rating, bestRating: 5, worstRating: 1 },
        }))
      : undefined,
  };
}

export function productBreadcrumbJsonLd(product: Product): JsonLd {
  const steps = [
    { name: "Home", path: "/" },
    { name: product.department.name, path: departmentUrl(product.department.slug) },
    { name: product.category.name, path: categoryUrl(product.department.slug, product.category.slug) },
    { name: product.name, path: productUrl(product.slug) },
  ];
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: steps.map((step, index) => ({ "@type": "ListItem", position: index + 1, name: step.name, item: absoluteUrl(step.path) })),
  };
}

export function organizationJsonLd(site: Site): JsonLd {
  const { company, contact } = site;
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: company.name,
    legalName: company.legal_name ?? undefined,
    url: siteUrl,
    logo: absoluteUrl("/apple-icon.png"),
    address: { "@type": "PostalAddress", streetAddress: company.address ?? undefined, addressLocality: company.city, postalCode: company.postal_code ?? undefined, addressCountry: "PK" },
    contactPoint: contact.phone || contact.email
      ? { "@type": "ContactPoint", contactType: "customer service", telephone: contact.phone ?? undefined, email: contact.email ?? undefined, areaServed: "PK" }
      : undefined,
  };
}

export function websiteJsonLd(name: string): JsonLd {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name,
    url: siteUrl,
    potentialAction: { "@type": "SearchAction", target: { "@type": "EntryPoint", urlTemplate: `${siteUrl}/search?q={search_term_string}` }, "query-input": "required name=search_term_string" },
  };
}
