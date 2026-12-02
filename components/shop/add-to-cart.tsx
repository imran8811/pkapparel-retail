"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { LoaderCircle, ShoppingBag } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { addToCart } from "@/lib/account/actions/cart";
import { notifyUiChange } from "@/lib/account/use-ui-state";
import { rupees, trackEvent } from "@/lib/analytics";

/** Adds one piece of the chosen colour and size to the cart. `soldOut`: the colour, or the chosen size, is sold out. */
export function AddToCart({ product, name, price, color, size, soldOut }: { product: string; name: string; price: number; color: string; size: string | null; soldOut: boolean }) {
  const [pending, startTransition] = useTransition();
  const router = useRouter();

  return (
    <Button
      type="button"
      size="lg"
      className="w-full"
      disabled={pending || soldOut || size === null}
      onClick={() =>
        startTransition(async () => {
          if (size === null) return;
          const result = await addToCart(product, color, size);
          if (result.ok) {
            notifyUiChange();
            trackEvent("add_to_cart", { currency: "PKR", value: rupees(price), items: [{ item_id: product, item_name: name, item_variant: `${color} / ${size}`, price: rupees(price), quantity: 1 }] });
            toast.success("Added to your cart.", { action: { label: "View cart", onClick: () => router.push("/cart") } });
          } else if (result.sessionEnded) {
            window.location.replace("/account/session-ended");
          } else {
            toast.error(result.message);
          }
        })
      }
    >
      {pending ? <LoaderCircle className="animate-spin" /> : <ShoppingBag />}
      {soldOut ? "Sold out" : size === null ? "Choose a size" : "Add to cart"}
    </Button>
  );
}
