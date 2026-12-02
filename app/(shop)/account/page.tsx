import Link from "next/link";
import { ArrowRight, MapPin, ShoppingBag } from "lucide-react";
import { AccountNotice, VerifyEmailBanner } from "@/components/account/account-notices";
import { Button } from "@/components/ui/button";
import { panelClass } from "@/components/forms/styles";
import { customerApi, getCart, requireCustomer } from "@/lib/account/session";
import type { Address } from "@/lib/account/types";
import { formatPrice } from "@/lib/format";
import { privatePageMetadata } from "@/lib/seo";

export const metadata = privatePageMetadata("Your account", "/account");

export default async function AccountPage() {
  const customer = await requireCustomer();
  const [cart, addresses] = await Promise.all([getCart(), customerApi<Address[]>("/v1/account/addresses")]);
  const home = addresses.find((address) => address.is_default);

  return (
    <div className="grid grid-cols-1 gap-8">
      <div>
        <AccountNotice />
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">Hello, {customer.name.split(" ")[0]}</h1>
        <p className="mt-2 text-muted-foreground">{customer.email}</p>
      </div>

      {!customer.email_verified ? <VerifyEmailBanner email={customer.email} /> : null}

      <div className="grid gap-4 md:grid-cols-2">
        <div className={`${panelClass} flex flex-col gap-4`}>
          <div className="flex items-center gap-3">
            <span className="grid size-11 shrink-0 place-items-center rounded-full bg-denim-50 text-denim-600">
              <ShoppingBag aria-hidden className="size-5" />
            </span>
            <div>
              <p className="font-medium">Your cart</p>
              <p className="text-sm text-muted-foreground">
                {cart.item_count === 0 ? "Empty" : `${cart.item_count} ${cart.item_count === 1 ? "item" : "items"} · ${formatPrice(cart.subtotal_paisa)}`}
              </p>
            </div>
          </div>
          <Button asChild variant="outline" className="mt-auto self-start">
            <Link href={cart.item_count === 0 ? "/" : "/cart"}>
              {cart.item_count === 0 ? "Start shopping" : "View your cart"} <ArrowRight />
            </Link>
          </Button>
        </div>

        <div className={`${panelClass} flex flex-col gap-4`}>
          <div className="flex items-center gap-3">
            <span className="grid size-11 shrink-0 place-items-center rounded-full bg-denim-50 text-denim-600">
              <MapPin aria-hidden className="size-5" />
            </span>
            <div className="min-w-0">
              <p className="font-medium">Delivery address</p>
              <p className="truncate text-sm text-muted-foreground">{home ? `${home.line1}, ${home.city}` : "None saved yet"}</p>
            </div>
          </div>
          <Button asChild variant="outline" className="mt-auto self-start">
            <Link href="/account/addresses">
              {home ? "Your addresses" : "Add an address"} <ArrowRight />
            </Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
