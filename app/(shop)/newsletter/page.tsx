import { Suspense } from "react";
import Link from "next/link";
import { CircleCheck, CircleAlert } from "lucide-react";
import { Container } from "@/components/layout/container";
import { Button } from "@/components/ui/button";
import { panelClass } from "@/components/forms/styles";
import { privatePageMetadata } from "@/lib/seo";

export const metadata = privatePageMetadata("Newsletter", "/newsletter");

/** Where the newsletter's confirmation link ends: whether it worked. */
export default function NewsletterPage({ searchParams }: PageProps<"/newsletter">) {
  return (
    <section className="py-14 sm:py-20">
      <Container className="max-w-xl">
        <Suspense fallback={<div className={`${panelClass} h-40`} />}>
          <Result searchParams={searchParams} />
        </Suspense>
      </Container>
    </section>
  );
}

async function Result({ searchParams }: Pick<PageProps<"/newsletter">, "searchParams">) {
  const confirmed = (await searchParams).status === "confirmed";
  return (
    <div className={`${panelClass} text-center`}>
      {confirmed ? <CircleCheck aria-hidden className="mx-auto size-10 text-emerald-600" /> : <CircleAlert aria-hidden className="mx-auto size-10 text-stitch-600" />}
      <h1 className="mt-4 text-2xl font-bold tracking-tight">{confirmed ? "You are subscribed" : "This link did not work"}</h1>
      <p className="mt-2 text-muted-foreground">
        {confirmed
          ? "Thank you! You will hear from us about new arrivals, sales and offers. Every newsletter has a link to unsubscribe."
          : "The link is not complete, or the address was unsubscribed since. You can sign up again at the bottom of any page."}
      </p>
      <Button asChild className="mt-6">
        <Link href="/">Continue shopping</Link>
      </Button>
    </div>
  );
}
