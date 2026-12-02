import { Suspense } from "react";
import { Container } from "@/components/layout/container";
import { UnsubscribeButton } from "@/components/layout/unsubscribe-button";
import { panelClass } from "@/components/forms/styles";
import { privatePageMetadata } from "@/lib/seo";

export const metadata = privatePageMetadata("Unsubscribe", "/newsletter/unsubscribe");

/** The unsubscribe link of every newsletter: a button confirms it (mail scanners only open links). */
export default function UnsubscribePage({ searchParams }: PageProps<"/newsletter/unsubscribe">) {
  return (
    <section className="py-14 sm:py-20">
      <Container className="max-w-xl">
        <div className={`${panelClass} text-center`}>
          <h1 className="text-2xl font-bold tracking-tight">Unsubscribe from our newsletter?</h1>
          <p className="mt-2 text-muted-foreground">You will no longer receive news about new arrivals, sales and offers. Emails about your orders still reach you.</p>
          <Suspense fallback={<div className="mt-6 h-11" />}>
            <Unsubscribe searchParams={searchParams} />
          </Suspense>
        </div>
      </Container>
    </section>
  );
}

async function Unsubscribe({ searchParams }: Pick<PageProps<"/newsletter/unsubscribe">, "searchParams">) {
  const token = (await searchParams).token;
  return <UnsubscribeButton token={typeof token === "string" ? token : ""} />;
}
