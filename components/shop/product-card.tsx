import Image from "next/image";
import Link from "next/link";
import { Price } from "@/components/shop/price";
import { Stars } from "@/components/shop/stars";
import { WishlistButton } from "@/components/shop/wishlist-button";
import { mediaSrc } from "@/lib/media";
import { productUrl, type CardColor, type ProductCard as Card } from "@/lib/shop";
import { cn } from "@/lib/utils";

/**
 * A product in a grid: photo (second photo on hover), its category (`label`), name, rating, price (on sale: with the
 * regular price) and colours, and the wishlist heart (outside the link, so it is a button of its own).
 */
export function ProductCard({ product, label, preload = false }: { product: Card; label?: string; preload?: boolean }) {
  const cover = product.colors[0];
  const hover = cover.hover_image;

  return (
    <div className="relative h-full">
    <Link href={productUrl(product.slug)} className="group flex h-full flex-col">
      <div className="relative aspect-[3/4] overflow-hidden rounded-2xl bg-white ring-1 ring-border">
        <Image
          src={mediaSrc(cover.image.path)}
          alt={cover.image.alt}
          fill
          preload={preload}
          sizes="(min-width: 1280px) 22vw, (min-width: 768px) 30vw, 46vw"
          className={cn("object-cover transition-opacity duration-500", hover && "group-hover:opacity-0", product.sold_out && "opacity-70")}
        />
        {hover ? (
          <Image
            src={mediaSrc(hover.path)}
            alt=""
            fill
            sizes="(min-width: 1280px) 22vw, (min-width: 768px) 30vw, 46vw"
            className="object-cover opacity-0 transition-opacity duration-500 group-hover:opacity-100"
          />
        ) : null}
        {product.sold_out ? (
          <span className="absolute top-3 left-3 rounded-full bg-denim-950/85 px-2.5 py-1 font-mono text-[10px] tracking-[0.14em] text-white uppercase">
            Sold out
          </span>
        ) : product.was_paisa !== null ? (
          <span className="absolute top-3 left-3 rounded-full bg-stitch-500 px-2.5 py-1 font-mono text-[10px] tracking-[0.14em] text-denim-950 uppercase">Sale</span>
        ) : null}
      </div>
      <div className="mt-3 flex flex-1 flex-col px-0.5">
        {label ? <p className="font-mono text-[10px] tracking-[0.16em] text-muted-foreground uppercase">{label}</p> : null}
        <h3 className="mt-1 leading-snug font-medium transition-colors group-hover:text-denim-600">{product.name}</h3>
        {product.rating ? (
          <p className="mt-1 flex items-center gap-1.5 text-xs text-muted-foreground">
            <Stars rating={product.rating.average} /> ({product.rating.count})
          </p>
        ) : null}
        <div className="mt-auto flex items-center justify-between gap-3 pt-2">
          <Price price={product.price_paisa} was={product.was_paisa} className="font-semibold" />
          <ColorDots colors={product.colors} />
        </div>
      </div>
    </Link>
    <WishlistButton slug={product.slug} name={product.name} price={product.price_paisa} overlay className="absolute top-3 right-3" />
    </div>
  );
}

/** Small round swatches; "+3" when there are more than fit. */
export function ColorDots({ colors, max = 5 }: { colors: Pick<CardColor, "slug" | "name" | "hex">[]; max?: number }) {
  if (colors.length < 2) return null;
  return (
    <span className="flex items-center" aria-label={`${colors.length} colours: ${colors.map((c) => c.name).join(", ")}`}>
      {colors.slice(0, max).map((color) => (
        <span key={color.slug} title={color.name} className="-ml-1 size-3.5 rounded-full ring-2 ring-background first:ml-0" style={{ backgroundColor: color.hex ?? "#c8d8f4" }} />
      ))}
      {colors.length > max ? <span className="ml-1 text-xs text-muted-foreground">+{colors.length - max}</span> : null}
    </span>
  );
}
