import { AddressBook } from "@/components/account/address-book";
import { customerApi, requireCustomer } from "@/lib/account/session";
import type { Address } from "@/lib/account/types";
import { privatePageMetadata } from "@/lib/seo";

export const metadata = privatePageMetadata("Your addresses", "/account/addresses");

export default async function AddressesPage() {
  await requireCustomer();
  const addresses = await customerApi<Address[]>("/v1/account/addresses");

  return (
    <div className="grid gap-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Addresses</h1>
        <p className="mt-2 text-muted-foreground">Where we deliver your orders. The default one is chosen first at checkout.</p>
      </div>
      {/* Keyed by the addresses, so the list is fresh after a change. */}
      <AddressBook key={JSON.stringify(addresses)} addresses={addresses} />
    </div>
  );
}
