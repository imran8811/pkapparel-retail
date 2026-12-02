import { Star } from "lucide-react";
import { cn } from "@/lib/utils";

/** Five stars filled to the rating (to the nearest whole star), read out as "Rated 4.5 out of 5". */
export function Stars({ rating, className }: { rating: number; className?: string }) {
  const filled = Math.round(rating);
  return (
    <span role="img" aria-label={`Rated ${rating} out of 5`} className={cn("inline-flex items-center gap-0.5", className)}>
      {[1, 2, 3, 4, 5].map((star) => (
        <Star key={star} aria-hidden className={cn("size-3.5", star <= filled ? "fill-stitch-500 text-stitch-500" : "fill-transparent text-cotton-300")} />
      ))}
    </span>
  );
}
