import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Container } from "@/components/layout/container";
import { ProductCard } from "@/components/shop/product-card";
import { Button } from "@/components/ui/button";
import { JsonLd } from "@/components/seo/json-ld";
import { getBanners, type ShopBanner } from "@/lib/banners";
import { getProducts, getSections } from "@/lib/catalog";
import { mediaSrc } from "@/lib/media";
import { departmentUrl } from "@/lib/shop";
import { getSite } from "@/lib/site";
import { organizationJsonLd, websiteJsonLd } from "@/lib/structured-data";

export default async function HomePage() {
  const [sections, newest, banners, site] = await Promise.all([getSections(), getProducts({ limit: 8 }), getBanners(), getSite()]);
  const departments = sections.departments.filter((department) => department.product_count > 0);
  const [hero, ...more] = banners;

  return (
    <>
      <JsonLd data={organizationJsonLd(site)} />
      <JsonLd data={websiteJsonLd(site.company.name)} />
      {hero ? <HeroBanner banner={hero} /> : (
      <section className="relative overflow-hidden bg-denim-900 text-cotton-50">
        <div aria-hidden className="absolute inset-0 twill-texture" />
        <Container className="relative py-20 sm:py-28">
          <p className="font-mono text-xs tracking-[0.2em] text-stitch-300 uppercase">PK Apparel</p>
          <h1 className="mt-5 max-w-2xl text-4xl leading-[1.05] font-bold tracking-[-0.03em] text-balance sm:text-6xl">
            Made in our own factory in Lahore
          </h1>
          <p className="mt-5 max-w-xl text-lg text-cotton-50/75">Everyday clothing for men and women, delivered across Pakistan.</p>
          {departments.length > 0 ? (
            <div className="mt-9 flex flex-wrap gap-3">
              {departments.map((department, index) => (
                <Button key={department.slug} asChild size="lg" variant={index === 0 ? "accent" : "outline-inverse"}>
                  <Link href={departmentUrl(department.slug)}>
                    Shop {department.name.toLowerCase()} <ArrowRight />
                  </Link>
                </Button>
              ))}
            </div>
          ) : null}
        </Container>
      </section>
      )}

      {more.length > 0 ? (
        <Container className="pt-10 sm:pt-14">
          <ul className="grid gap-4 sm:grid-cols-2">
            {more.map((banner) => (
              <li key={banner.id}>
                <PromoBanner banner={banner} />
              </li>
            ))}
          </ul>
        </Container>
      ) : null}

      <Container className="py-14 sm:py-20">
        <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">New arrivals</h2>
        {newest.length > 0 ? (
          <ul className="mt-8 grid grid-cols-2 gap-x-4 gap-y-8 sm:gap-x-6 md:grid-cols-3 xl:grid-cols-4">
            {newest.map((product, index) => (
              <li key={product.slug}>
                <ProductCard product={product} preload={index === 0} />
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-6 rounded-2xl border border-dashed border-border px-6 py-12 text-center text-muted-foreground">New products are on their way.</p>
        )}
      </Container>
    </>
  );
}

/** The first banner, across the page: its image, with the title, text and button over it. */
function HeroBanner({ banner }: { banner: ShopBanner }) {
  return (
    <section className="relative overflow-hidden bg-denim-900 text-cotton-50">
      <Image src={mediaSrc(banner.image.path)} alt="" fill preload sizes="100vw" className="object-cover" />
      <div aria-hidden className="absolute inset-0 bg-gradient-to-r from-denim-950/85 via-denim-950/55 to-denim-950/10" />
      <Container className="relative py-24 sm:py-32">
        <h1 className="max-w-2xl text-4xl leading-[1.05] font-bold tracking-[-0.03em] text-balance sm:text-6xl">{banner.title}</h1>
        {banner.text ? <p className="mt-5 max-w-xl text-lg text-cotton-50/85">{banner.text}</p> : null}
        {banner.link && banner.button_label ? (
          <Button asChild size="lg" variant="accent" className="mt-9">
            <BannerLink href={banner.link}>
              {banner.button_label} <ArrowRight />
            </BannerLink>
          </Button>
        ) : null}
      </Container>
    </section>
  );
}

/** A further banner: a tile with its image and title. */
function PromoBanner({ banner }: { banner: ShopBanner }) {
  const content = (
    <>
      <Image src={mediaSrc(banner.image.path)} alt="" fill sizes="(min-width: 640px) 50vw, 100vw" className="object-cover transition-transform duration-500 group-hover:scale-[1.02]" />
      <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-denim-950/80 via-denim-950/25 to-transparent" />
      <div className="absolute inset-x-0 bottom-0 p-6 text-cotton-50">
        <p className="text-2xl font-bold tracking-tight">{banner.title}</p>
        {banner.text ? <p className="mt-1 text-sm text-cotton-50/85">{banner.text}</p> : null}
        {banner.link && banner.button_label ? (
          <span className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-stitch-300">
            {banner.button_label} <ArrowRight className="size-4" />
          </span>
        ) : null}
      </div>
    </>
  );
  const className = "group relative block aspect-[16/9] overflow-hidden rounded-3xl bg-denim-900";
  return banner.link ? (
    <BannerLink href={banner.link} className={className}>
      {content}
    </BannerLink>
  ) : (
    <div className={className}>{content}</div>
  );
}

/** A page of the shop opens in place; another address in a new tab. */
function BannerLink({ href, className, children }: { href: string; className?: string; children: React.ReactNode }) {
  return href.startsWith("/") ? (
    <Link href={href} className={className}>
      {children}
    </Link>
  ) : (
    <a href={href} target="_blank" rel="noopener noreferrer" className={className}>
      {children}
    </a>
  );
}
