import { GoogleAnalytics } from "@/components/analytics/google-analytics";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { Toaster } from "@/components/ui/sonner";
import { getSections } from "@/lib/catalog";
import { getSite } from "@/lib/site";

/** The shop's pages: sticky header with the departments, and the footer; Google Analytics here only (not the admin). */
export default async function ShopLayout({ children }: LayoutProps<"/">) {
  const [site, sections] = await Promise.all([getSite(), getSections()]);

  return (
    <>
      <SiteHeader sections={sections} />
      <main id="main" className="flex-1">
        {children}
      </main>
      <SiteFooter site={site} sections={sections} />
      <Toaster position="bottom-center" />
      <GoogleAnalytics />
    </>
  );
}
