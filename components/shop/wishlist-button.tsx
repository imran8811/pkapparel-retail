"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { Heart, LoaderCircle } from "lucide-react";
import { toast } from "sonner";
import { toggleWishlist } from "@/lib/account/actions/wishlist";
import { setWishlist, useWishlist } from "@/lib/account/wishlist-store";
import { useUiState } from "@/lib/account/use-ui-state";
import { rupees, trackEvent } from "@/lib/analytics";
import { cn } from "@/lib/utils";

/**
 * The heart that saves a product to the wishlist (accounts only: guests go to the login page first, and come back).
 * `overlay`: a round button on a product photo.
 */
export function WishlistButton({ slug, name, price, overlay = false, className }: { slug: string; name: string; price: number; overlay?: boolean; className?: string }) {
  const { signedIn } = useUiState();
  const saved = useWishlist(signedIn);
  const isSaved = saved?.has(slug) ?? false;
  const [pending, startTransition] = useTransition();
  const router = useRouter();
  const toLogin = () => router.push(`/login?next=${encodeURIComponent(window.location.pathname + window.location.search)}`);

  return (
    <button
      type="button"
      aria-pressed={isSaved}
      aria-label={isSaved ? `Remove ${name} from your wishlist` : `Save ${name} to your wishlist`}
      title={isSaved ? "Saved to your wishlist" : "Save to your wishlist"}
      disabled={pending}
      onClick={() => {
        if (!signedIn) {
          toLogin();
          return;
        }
        startTransition(async () => {
          const result = await toggleWishlist(slug, !isSaved);
          if (result.ok) {
            setWishlist(result.slugs);
            if (!isSaved) {
              trackEvent("add_to_wishlist", { currency: "PKR", value: rupees(price), items: [{ item_id: slug, item_name: name, price: rupees(price) }] });
              toast.success("Saved to your wishlist.", { action: { label: "View", onClick: () => router.push("/account/wishlist") } });
            }
          } else if (result.signedOut) {
            toLogin();
          } else {
            toast.error(result.message);
          }
        });
      }}
      className={cn(
        "grid place-items-center transition-colors disabled:opacity-70",
        overlay ? "size-9 rounded-full bg-white/90 shadow-sm ring-1 ring-black/5 backdrop-blur hover:bg-white" : "size-11 rounded-full border border-border bg-white hover:border-denim-300",
        className,
      )}
    >
      {pending ? <LoaderCircle className="size-4 animate-spin" /> : <Heart className={cn("size-4.5", isSaved ? "fill-stitch-500 text-stitch-500" : "text-denim-900")} />}
    </button>
  );
}
