import { formatPrice } from "@/lib/format";
import { cn } from "@/lib/utils";

/** A price. On sale: the sale price, the regular price struck through, and (large) the percentage off. */
export function Price({ price, was, large = false, className }: { price: number; was: number | null; large?: boolean; className?: string }) {
  if (was === null || was <= price) return <span className={cn("tabular-nums", className)}>{formatPrice(price)}</span>;
  const off = Math.round(((was - price) / was) * 100);

  return (
    <span className={cn("inline-flex flex-wrap items-baseline gap-x-2 gap-y-1", className)}>
      <span className="text-stitch-700 tabular-nums">{formatPrice(price)}</span>
      <s className="text-[0.8em] font-normal text-muted-foreground tabular-nums">
        <span className="sr-only">was </span>
        {formatPrice(was)}
      </s>
      {large ? <span className="self-center rounded-full bg-orange-50 px-2 py-0.5 text-xs font-semibold text-stitch-700">{off}% off</span> : null}
    </span>
  );
}
