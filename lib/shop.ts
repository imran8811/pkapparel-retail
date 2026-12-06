/* Shop types and helpers shared by server and client components. */

import { inSentence } from "@/lib/format";

export type ProductImage = { path: string; alt: string; width: number; height: number };

/**
 * The stock website: jeans in stock sold by set to shops, a project of its own (owner decision 2026-12-04), linked from
 * the header.
 */
export const STOCK_LINK = { href: "https://www.stock.pkapparel.com", label: "Stock", description: "Jeans in stock for shops, sold by set" } as const;

/**
 * The departments in staff order (Admin → Categories), each with the categories that have products in it. A
 * department's page is /{department}, a category's /{department}/{category}.
 */
export type ShopSections = { departments: ShopDepartment[] };

export type ShopDepartment = {
  slug: string;
  name: string;
  /** Its name in titles: "Men's" in "Men's jeans pants". */
  possessive: string;
  product_count: number;
  categories: { slug: string; name: string; product_count: number }[];
};

export type CardColor = { name: string; slug: string; hex: string | null; image: ProductImage; hover_image: ProductImage | null };

/** The average of a product's shown reviews (1–5, one decimal) and how many there are. */
export type Rating = { average: number; count: number };

/** A review by a buyer (owner decision 2026-12-02: buyers only, shown at once). */
export type ProductReview = {
  id: number;
  /** "Ali R." */
  author: string;
  rating: number;
  title: string | null;
  body: string;
  /** What was bought, e.g. "Black, size 32". */
  bought: string | null;
  photos: { path: string; width: number; height: number }[];
  created_at: string;
};

export type ProductCard = {
  slug: string;
  name: string;
  /** The department's slug. */
  department: string;
  /** The category's slug. */
  category: string;
  /** What the customer pays: the sale price while the product is on sale. */
  price_paisa: number;
  /** The regular price while the product is on sale. */
  was_paisa: number | null;
  rating: Rating | null;
  fit: string | null;
  /** Every size, in the product's order. */
  sizes: string[];
  /** The sizes in stock in at least one colour. */
  sizes_in_stock: string[];
  sold_out: boolean;
  colors: CardColor[];
};

export type ProductColor = {
  name: string;
  slug: string;
  hex: string | null;
  images: ProductImage[];
  /** Every size of the product, in its order. */
  sizes: { size: string; in_stock: boolean }[];
};

export type SizeChart = {
  name: string;
  unit: "in" | "cm";
  measurements: string[];
  rows: { size: string; values: string[] }[];
  note: string | null;
};

export type Product = {
  slug: string;
  name: string;
  department: { slug: string; name: string; possessive: string };
  category: { slug: string; name: string };
  /** What the customer pays: the sale price while the product is on sale. */
  price_paisa: number;
  /** The regular price while the product is on sale. */
  was_paisa: number | null;
  rating: Rating | null;
  /** The newest 20 shown reviews. */
  reviews: ProductReview[];
  description: string;
  /** The details of its kind of garment that are filled in, labeled and in display order. */
  specs: { key: string; label: string; value: string }[];
  size_system: "waist" | "letter" | "other";
  sizes: string[];
  size_chart: SizeChart | null;
  colors: ProductColor[];
  sold_out: boolean;
  updated_at: string;
  related: ProductCard[];
};

export function departmentUrl(department: string): string {
  return `/${department}`;
}

export function categoryUrl(department: string, category: string): string {
  return `/${department}/${category}`;
}

export function productUrl(slug: string, color?: string): string {
  return `/products/${slug}${color ? `?color=${encodeURIComponent(color)}` : ""}`;
}

export function findDepartment(sections: ShopSections, slug: string): ShopDepartment | undefined {
  return sections.departments.find((department) => department.slug === slug);
}

/** "Men's jeans pants": a category in a department, for titles and labels. */
export function categoryTitle(department: Pick<ShopDepartment, "possessive">, category: { name: string }): string {
  return `${department.possessive} ${inSentence(category.name)}`;
}

/** "stretch" → "Stretch", "non-stretch" → "Rigid (no stretch)"; other details as staff typed them. */
export function specValue(key: string, value: string): string {
  if (key === "stretch") return value === "stretch" ? "Stretch" : value === "non-stretch" ? "Rigid (no stretch)" : value;
  return value;
}

const LETTERS = ["XXS", "XS", "S", "M", "L", "XL", "XXL", "3XL", "4XL", "5XL"];

/** Sizes of different products in one order: waist sizes (24–48), then letter sizes (XXS–5XL), then any others A–Z. */
export function compareSizes(a: string, b: string): number {
  const rank = (size: string): [number, number] => {
    if (/^\d+$/.test(size)) return [0, Number(size)];
    const letter = LETTERS.indexOf(size);
    return letter >= 0 ? [1, letter] : [2, 0];
  };
  const [groupA, valueA] = rank(a);
  const [groupB, valueB] = rank(b);
  return groupA - groupB || valueA - valueB || a.localeCompare(b, "en", { numeric: true });
}

export const SORTS = [
  { value: "newest", label: "Newest" },
  { value: "price-asc", label: "Price: low to high" },
  { value: "price-desc", label: "Price: high to low" },
] as const;

export type ShopSort = (typeof SORTS)[number]["value"];
