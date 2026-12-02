import type { Metadata } from "next";
import { EmptyState, PageHeader, Panel, StatTile } from "@/components/admin/page-parts";
import { NewNewsletterButton, NewsletterRows, PerHourForm } from "@/components/admin/newsletter-manager";
import { adminApi } from "@/lib/admin/session";
import type { NewsletterOverview } from "@/lib/admin/types";

export const metadata: Metadata = { title: "Newsletter" };

/** Newsletters written and sent from the admin (owner decision 2026-12-02), and their subscribers. */
export default async function NewsletterPage() {
  const { subscribers, per_hour: perHour, newsletters } = await adminApi<NewsletterOverview>("/v1/admin/newsletters");

  return (
    <>
      <PageHeader
        title="Newsletter"
        description="Customers sign up at the bottom of every page and confirm by email. Newsletters go out from the shop's address, a batch at a time, each with an unsubscribe link."
        actions={<NewNewsletterButton />}
      />
      <div className="mb-6 grid grid-cols-3 gap-3">
        <StatTile label="Subscribed" value={subscribers.subscribed} />
        <StatTile label="Not confirmed yet" value={subscribers.pending} note="Removed after 30 days" />
        <StatTile label="Unsubscribed" value={subscribers.unsubscribed} />
      </div>
      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="min-w-0">
          {newsletters.length === 0 ? (
            <EmptyState title="No newsletters yet">Write one with “New newsletter”.</EmptyState>
          ) : (
            <NewsletterRows newsletters={newsletters} subscribers={subscribers.subscribed} />
          )}
        </div>
        <Panel title="Sending">
          <PerHourForm perHour={perHour} />
        </Panel>
      </div>
    </>
  );
}
