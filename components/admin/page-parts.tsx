import type { ReactNode } from "react";
import Link from "next/link";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

/* Building blocks shared by admin pages. */

export function PageHeader({ title, description, actions }: { title: ReactNode; description?: ReactNode; actions?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4 sm:mb-8">
      <div className="min-w-0">
        <h1 className="font-heading text-2xl font-semibold tracking-tight text-denim-950 sm:text-3xl">{title}</h1>
        {description ? <p className="mt-1.5 max-w-2xl text-sm text-muted-foreground">{description}</p> : null}
      </div>
      {actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : null}
    </div>
  );
}

export function Panel({ id, title, description, children, className }: { id?: string; title?: ReactNode; description?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section id={id} className={cn("scroll-mt-20 rounded-2xl border bg-white p-5 sm:p-6", className)}>
      {title ? (
        <header className="mb-5">
          <h2 className="font-heading text-lg font-semibold tracking-tight">{title}</h2>
          {description ? <p className="mt-1 text-sm text-muted-foreground">{description}</p> : null}
        </header>
      ) : null}
      {children}
    </section>
  );
}

export function EmptyState({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="rounded-2xl border border-dashed bg-white/60 px-6 py-14 text-center">
      <p className="font-heading text-lg font-semibold">{title}</p>
      {children ? <div className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">{children}</div> : null}
    </div>
  );
}

/** Loading placeholder shown while an admin page fetches its data. */
export function AdminLoading() {
  return (
    <div aria-busy="true" aria-label="Loading">
      <Skeleton className="h-8 w-56" />
      <Skeleton className="mt-3 h-4 w-80 max-w-full" />
      <div className="mt-8 grid gap-3">
        {Array.from({ length: 6 }, (_, index) => (
          <Skeleton key={index} className="h-14 w-full rounded-xl" />
        ))}
      </div>
    </div>
  );
}

export type Tone = "neutral" | "blue" | "green" | "orange" | "red" | "muted";

/** Small coloured label, e.g. a status. */
export function Pill({ tone = "neutral", children }: { tone?: Tone; children: ReactNode }) {
  const tones = {
    neutral: "bg-cotton-100 text-denim-900 ring-cotton-300",
    blue: "bg-denim-50 text-denim-700 ring-denim-200",
    green: "bg-emerald-50 text-emerald-800 ring-emerald-200",
    orange: "bg-orange-50 text-stitch-700 ring-stitch-300",
    red: "bg-red-50 text-red-700 ring-red-200",
    muted: "bg-white text-muted-foreground ring-border",
  };
  return (
    <span className={cn("inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium whitespace-nowrap ring-1 ring-inset", tones[tone])}>
      {children}
    </span>
  );
}

/** Links that filter a list (e.g. by status), with their counts; `children` sits at the end of the row (e.g. a search). */
export function FilterTabs({ tabs, children }: { tabs: { href: string; label: string; count?: number; active: boolean }[]; children?: ReactNode }) {
  return (
    <div className="mb-5 flex flex-wrap items-center gap-2">
      {tabs.map((tab) => (
        <Link
          key={tab.href}
          href={tab.href}
          aria-current={tab.active ? "page" : undefined}
          className={cn("flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-sm", tab.active ? "border-denim-900 bg-denim-900 text-white" : "bg-white hover:border-denim-300")}
        >
          {tab.label}
          {tab.count !== undefined ? <span className={cn("text-xs tabular-nums", tab.active ? "text-cotton-50/70" : "text-muted-foreground")}>{tab.count}</span> : null}
        </Link>
      ))}
      {children}
    </div>
  );
}

/**
 * A headline number: label, value and an optional note. `href` makes the whole tile a link (e.g. to the list behind
 * the count); `attention` marks work waiting for the shop (the label says what, so colour is never the only cue).
 */
export function StatTile({ label, value, note, href, attention = false }: { label: string; value: ReactNode; note?: ReactNode; href?: string; attention?: boolean }) {
  const body = (
    <>
      <p className="text-sm text-muted-foreground">{label}</p>
      <p className="mt-1 text-2xl font-semibold tracking-tight text-denim-950">{value}</p>
      {note ? <p className="mt-1 text-xs text-muted-foreground">{note}</p> : null}
    </>
  );
  const className = cn("block rounded-2xl border bg-white p-4 sm:p-5", attention && "border-stitch-300 bg-orange-50/50");
  return href ? (
    <Link href={href} className={cn(className, "transition-colors hover:border-denim-300")}>
      {body}
    </Link>
  ) : (
    <div className={className}>{body}</div>
  );
}
