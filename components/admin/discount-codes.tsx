"use client";

import { useState } from "react";
import { PencilIcon, PlusIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SelectField, SwitchField, TextField } from "@/components/admin/form";
import { DeleteButton } from "@/components/admin/delete-button";
import { ItemDialog } from "@/components/admin/item-dialog";
import { Pill, type Tone } from "@/components/admin/page-parts";
import { deleteDiscountCode, saveDiscountCode } from "@/lib/admin/actions/marketing";
import { formatDay } from "@/lib/admin/time";
import type { DiscountCode, DiscountKind } from "@/lib/admin/types";
import { formatPrice } from "@/lib/format";

const KINDS: { value: DiscountKind; label: string }[] = [
  { value: "percent", label: "A percentage off" },
  { value: "amount", label: "An amount off" },
  { value: "free_delivery", label: "Free delivery" },
];

/** "10% off · on Rs 3,000 or more · not on sale items · once per customer · until 25 Dec 2026" */
export function describeCode(code: DiscountCode): string {
  const what = code.kind === "percent" ? `${code.value}% off` : code.kind === "amount" ? `${formatPrice(code.value)} off` : "Free delivery";
  return [
    what,
    code.min_subtotal_paisa ? `on ${formatPrice(code.min_subtotal_paisa)} or more` : null,
    code.applies_to_sale ? "sale items too" : "not on sale items",
    code.once_per_customer ? "once per customer" : null,
    code.starts_on ? `from ${formatDay(code.starts_on)}` : null,
    code.ends_on ? `until ${formatDay(code.ends_on)}` : null,
  ]
    .filter(Boolean)
    .join(" · ");
}

/** Whether customers can use it today: off, scheduled, expired, used up, or active. */
export function codeStatus(code: DiscountCode, today: string): { label: string; tone: Tone } {
  if (!code.is_active) return { label: "Off", tone: "muted" };
  if (code.ends_on && code.ends_on < today) return { label: "Expired", tone: "muted" };
  if (code.starts_on && code.starts_on > today) return { label: "Scheduled", tone: "blue" };
  if (code.max_uses !== null && code.uses >= code.max_uses) return { label: "Used up", tone: "muted" };
  return { label: "Active", tone: "green" };
}

export function DiscountCodeRows({ codes, today }: { codes: DiscountCode[]; today: string }) {
  return (
    <ul className="overflow-hidden rounded-2xl border bg-white">
      {codes.map((code) => {
        const status = codeStatus(code, today);
        return (
          <li key={code.id} className="flex flex-wrap items-center gap-x-4 gap-y-1 border-b px-4 py-3 last:border-b-0 sm:px-5">
            <div className="min-w-0 flex-1">
              <p className="font-mono font-medium">{code.code}</p>
              <p className="text-sm text-muted-foreground">{describeCode(code)}</p>
              {code.note ? <p className="text-xs text-muted-foreground italic">{code.note}</p> : null}
            </div>
            <span className="text-right text-sm">
              {code.uses}
              {code.max_uses !== null ? ` of ${code.max_uses}` : ""} {code.uses === 1 && code.max_uses === null ? "order" : "orders"}
              <span className="block text-xs text-muted-foreground tabular-nums">{formatPrice(code.discounted_paisa)} off</span>
            </span>
            <Pill tone={status.tone}>{status.label}</Pill>
            <div className="flex">
              <ItemDialog
                title={`Edit ${code.code}`}
                action={saveDiscountCode}
                trigger={
                  <Button variant="ghost" size="icon-sm" aria-label={`Edit ${code.code}`}>
                    <PencilIcon />
                  </Button>
                }
              >
                <input type="hidden" name="id" value={code.id} />
                <DiscountFields code={code} />
              </ItemDialog>
              <DeleteButton
                iconOnly
                label={`Delete ${code.code}`}
                title={`Delete ${code.code}?`}
                description="Only possible when no order used it. Otherwise switch it off: it stays with those orders."
                onConfirm={() => deleteDiscountCode(code.id)}
              />
            </div>
          </li>
        );
      })}
    </ul>
  );
}

export function AddDiscountCodeButton() {
  return (
    <ItemDialog
      title="New discount code"
      description="Customers type it in their cart. It is checked again when the order is placed."
      action={saveDiscountCode}
      submitLabel="Create code"
      trigger={
        <Button size="sm">
          <PlusIcon /> New code
        </Button>
      }
    >
      <DiscountFields code={null} />
    </ItemDialog>
  );
}

function DiscountFields({ code }: { code: DiscountCode | null }) {
  const [kind, setKind] = useState<DiscountKind>(code?.kind ?? "percent");

  return (
    <>
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField label="Code" name="code" defaultValue={code?.code} placeholder="e.g. EID20" maxLength={30} autoComplete="off" className="font-mono uppercase" hint="Letters, numbers and dashes. Any case works for customers." />
        <SelectField label="What it gives" name="kind" defaultValue={kind} options={KINDS} onChange={(event) => setKind(event.target.value as DiscountKind)} />
      </div>
      {kind === "percent" ? (
        <TextField label="Percentage off" name="percent" inputMode="numeric" defaultValue={code?.kind === "percent" ? String(code.value) : ""} placeholder="e.g. 10" hint="1 to 90, off the pieces it applies to." fieldClassName="sm:max-w-xs" />
      ) : kind === "amount" ? (
        <TextField label="Amount off (Rs)" name="amount" inputMode="numeric" defaultValue={code?.kind === "amount" ? String(code.value / 100) : ""} placeholder="e.g. 500" hint="Never more than the pieces it applies to." fieldClassName="sm:max-w-xs" />
      ) : (
        <p className="text-sm text-muted-foreground">The order has free delivery.</p>
      )}
      <div className="grid gap-4 sm:grid-cols-3">
        <TextField label="Minimum order (Rs)" name="min_subtotal" inputMode="numeric" defaultValue={code?.min_subtotal_paisa ? String(code.min_subtotal_paisa / 100) : ""} placeholder="None" hint="Of pieces it applies to." />
        <TextField label="From" name="starts_on" type="date" defaultValue={code?.starts_on ?? ""} hint="Optional. Pakistan dates." />
        <TextField label="Until" name="ends_on" type="date" defaultValue={code?.ends_on ?? ""} hint="Optional. Included." />
      </div>
      <TextField label="Orders in all" name="max_uses" inputMode="numeric" defaultValue={code?.max_uses ? String(code.max_uses) : ""} placeholder="No limit" hint="Cancelled orders give their use back." fieldClassName="sm:max-w-xs" />
      <SwitchField label="Once per customer" name="once_per_customer" defaultChecked={code?.once_per_customer ?? false} hint="Checked by email address when the order is placed." />
      <SwitchField label="Also on items already on sale" name="applies_to_sale" defaultChecked={code?.applies_to_sale ?? false} />
      <SwitchField label="Active" name="is_active" defaultChecked={code?.is_active ?? true} hint="Switched off, customers cannot use it." />
      <TextField label="Note for staff" name="note" defaultValue={code?.note ?? ""} maxLength={200} placeholder="e.g. Eid campaign on Instagram" hint="Optional. Customers do not see it." />
    </>
  );
}
