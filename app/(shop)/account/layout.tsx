import { Suspense } from "react";
import { AccountNav, AccountNavFallback } from "@/components/account/account-nav";
import { Container } from "@/components/layout/container";

/**
 * The customer account: a tab bar above each page. Data is loaded by the pages, never here. The tabs mark the current
 * page from the URL, so they stream in behind a static fallback.
 */
export default function AccountLayout({ children }: LayoutProps<"/account">) {
  return (
    <>
      <section className="border-b border-border bg-cotton-100/60">
        <Container className="pt-8 sm:pt-10">
          <p className="font-mono text-xs tracking-[0.2em] text-muted-foreground uppercase">Your account</p>
          <div className="mt-4">
            <Suspense fallback={<AccountNavFallback />}>
              <AccountNav />
            </Suspense>
          </div>
        </Container>
      </section>
      <section className="py-10 sm:py-14">
        <Container>{children}</Container>
      </section>
    </>
  );
}
