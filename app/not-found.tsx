import Link from "next/link";
import { LogoMark } from "@/components/brand/logo";
import { Button } from "@/components/ui/button";

/** Any address that is not a page, or a product the shop no longer shows. */
export default function NotFound() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center px-6 py-24 text-center">
      <Link href="/" aria-label="PK Apparel, home">
        <LogoMark className="h-16 w-auto text-brand" />
      </Link>
      <h1 className="mt-10 text-3xl font-bold tracking-tight">Page not found</h1>
      <p className="mt-3 max-w-md text-muted-foreground">This page does not exist, or the product is no longer in the shop.</p>
      <Button asChild className="mt-8">
        <Link href="/">Go to the shop</Link>
      </Button>
    </main>
  );
}
