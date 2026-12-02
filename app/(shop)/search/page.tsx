import type { Metadata } from "next";
import { Suspense } from "react";
import { SearchIcon } from "lucide-react";
import { Container } from "@/components/layout/container";
import { ProductBrowser } from "@/components/shop/product-browser";
import { getProducts } from "@/lib/catalog";

export const metadata: Metadata = { title: "Search", robots: { index: false, follow: true } };

export default function SearchPage({ searchParams }: PageProps<"/search">) {
  return (
    <Container className="pt-10 pb-20 sm:pt-14">
      <h1 className="text-3xl font-bold tracking-[-0.02em] sm:text-4xl">Search</h1>
      <Suspense fallback={<SearchForm query="" />}>
        <Results searchParams={searchParams} />
      </Suspense>
    </Container>
  );
}

async function Results({ searchParams }: Pick<PageProps<"/search">, "searchParams">) {
  const value = (await searchParams).q;
  const query = (Array.isArray(value) ? value[0] : value)?.trim().slice(0, 80) ?? "";
  const products = query ? await getProducts({ q: query }) : [];

  return (
    <>
      <SearchForm query={query} />
      {query ? (
        products.length > 0 ? (
          <div className="mt-8">
            <ProductBrowser products={products} />
          </div>
        ) : (
          <p className="mt-8 rounded-2xl border border-dashed border-border px-6 py-12 text-center text-muted-foreground">
            Nothing found for “{query}”. Try another word, such as a colour or “jeans”.
          </p>
        )
      ) : null}
    </>
  );
}

function SearchForm({ query }: { query: string }) {
  return (
    <form action="/search" role="search" className="relative mt-6 max-w-xl">
      <SearchIcon aria-hidden className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-muted-foreground" />
      <input
        name="q"
        type="search"
        defaultValue={query}
        placeholder="Search products, colours or categories"
        aria-label="Search products"
        className="h-12 w-full rounded-full border border-input bg-white pr-4 pl-11 outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/40"
      />
    </form>
  );
}
