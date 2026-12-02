import type { Metadata } from "next";
import { AddDiscountCodeButton, DiscountCodeRows } from "@/components/admin/discount-codes";
import { EmptyState, PageHeader } from "@/components/admin/page-parts";
import { adminApi } from "@/lib/admin/session";
import { todayInPakistan } from "@/lib/admin/time";
import type { DiscountCode } from "@/lib/admin/types";

export const metadata: Metadata = { title: "Discount codes" };

/** Discount codes (owner decision 2026-12-02, question 22), the newest first. */
export default async function DiscountCodesPage() {
  const codes = await adminApi<DiscountCode[]>("/v1/admin/discount-codes");

  return (
    <>
      <PageHeader
        title="Discount codes"
        description="Codes customers type in their cart: a percentage or an amount off, or free delivery. Unless you allow it, a code does not apply to items already on sale."
        actions={<AddDiscountCodeButton />}
      />
      {codes.length === 0 ? <EmptyState title="No codes yet">Create one with “New code”, then share it in a post, an email or a banner.</EmptyState> : <DiscountCodeRows codes={codes} today={todayInPakistan()} />}
    </>
  );
}
