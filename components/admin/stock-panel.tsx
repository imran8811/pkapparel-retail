"use client";

import { useState } from "react";
import { PackagePlusIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Field, SelectField, TextField, useAdminForm } from "@/components/admin/form";
import { ItemDialog } from "@/components/admin/item-dialog";
import { Panel } from "@/components/admin/page-parts";
import { inputClass } from "@/components/admin/styles";
import { updateStock } from "@/lib/admin/actions/stock";
import { formatDateTime } from "@/lib/admin/time";
import type { AdminColor, AdminProduct, StockMovement, StockReason } from "@/lib/admin/types";
import { cn } from "@/lib/utils";

const REASONS: { value: StockReason; label: string; hint: string }[] = [
  { value: "received", label: "Received (add pieces)", hint: "The pieces that arrived, per size." },
  { value: "counted", label: "Counted (set the stock)", hint: "The pieces actually there, per size. The difference is recorded." },
  { value: "damaged", label: "Damaged or lost (take out)", hint: "The pieces to take out of stock, per size." },
];

const REASON_LABELS: Record<StockReason, string> = { received: "Received", counted: "Counted", damaged: "Damaged or lost" };

/** Pieces in stock per colour and size, how to change them, and the latest changes. */
export function StockPanel({ product, history }: { product: AdminProduct; history: StockMovement[] }) {
  return (
    <Panel title="Stock" description={`${product.stock} piece${product.stock === 1 ? "" : "s"} in stock. The shop shows a size as sold out when it has none.`}>
      {product.colors.length === 0 ? (
        <p className="text-sm text-muted-foreground">Add a colour first.</p>
      ) : (
        <div className="overflow-x-auto rounded-xl border">
          <table className="w-full text-sm">
            <thead className="bg-cotton-50 text-left">
              <tr>
                <th scope="col" className="px-3 py-2 font-medium">
                  Colour
                </th>
                {product.sizes.map((size) => (
                  <th key={size} scope="col" className="px-3 py-2 text-center font-mono font-medium">
                    {size}
                  </th>
                ))}
                <th scope="col" className="px-3 py-2 text-right font-medium">
                  Total
                </th>
                <th scope="col" className="px-3 py-2">
                  <span className="sr-only">Change</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {product.colors.map((color) => (
                <tr key={color.id} className="border-t">
                  <th scope="row" className="px-3 py-2 text-left font-medium whitespace-nowrap">
                    {color.name}
                  </th>
                  {color.stock.map((size) => (
                    <td key={size.size} className={cn("px-3 py-2 text-center tabular-nums", size.stock === 0 && "text-muted-foreground")}>
                      {size.stock}
                    </td>
                  ))}
                  <td className="px-3 py-2 text-right font-medium tabular-nums">{color.stock.reduce((sum, size) => sum + size.stock, 0)}</td>
                  <td className="px-3 py-2 text-right">
                    <StockDialog color={color} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {history.length > 0 ? (
        <div className="mt-6">
          <h3 className="text-sm font-medium">Latest changes</h3>
          <ul className="mt-2 divide-y rounded-xl border text-sm">
            {history.map((movement) => (
              <li key={movement.id} className="flex flex-wrap items-baseline gap-x-3 gap-y-0.5 px-3 py-2">
                <span className={cn("w-12 font-mono font-medium tabular-nums", movement.change > 0 ? "text-emerald-700" : "text-destructive")}>
                  {movement.change > 0 ? `+${movement.change}` : movement.change}
                </span>
                <span>
                  {movement.color}, size <span className="font-mono">{movement.size}</span>: {REASON_LABELS[movement.reason] ?? movement.reason}, now {movement.stock_after}
                </span>
                {movement.note ? <span className="text-muted-foreground">“{movement.note}”</span> : null}
                <span className="ml-auto text-xs text-muted-foreground">
                  {formatDateTime(movement.created_at)}
                  {movement.staff ? ` · ${movement.staff}` : ""}
                </span>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </Panel>
  );
}

function StockDialog({ color }: { color: AdminColor }) {
  const [reason, setReason] = useState<StockReason>("received");
  const current = REASONS.find((option) => option.value === reason) ?? REASONS[0];

  return (
    <ItemDialog
      title={`Stock of ${color.name}`}
      action={updateStock.bind(null, color.id)}
      submitLabel="Save stock"
      trigger={
        <Button variant="outline" size="sm">
          <PackagePlusIcon /> Change
        </Button>
      }
    >
      <SelectField label="What happened" name="reason" value={reason} onChange={(event) => setReason(event.target.value as StockReason)} options={REASONS} hint={current.hint} />
      <Field label="Pieces per size" name="quantities" hint="Leave a size empty to keep it as it is.">
        {() => (
          <div className="grid grid-cols-3 gap-3 sm:grid-cols-4">
            {color.stock.map((size) => (
              <QuantityInput key={size.size} size={size.size} stock={size.stock} />
            ))}
          </div>
        )}
      </Field>
      <TextField label="Note" name="note" maxLength={255} placeholder="Optional, e.g. the delivery or why" />
    </ItemDialog>
  );
}

/** The pieces of one size, with the API's message for it (e.g. "Only 2 in stock."). */
function QuantityInput({ size, stock }: { size: string; stock: number }) {
  const { state } = useAdminForm();
  const name = `qty_${size}`;
  const error = state.fields?.[name];
  return (
    <label className="grid content-start gap-1 text-sm">
      <span>
        <span className="font-mono font-medium">{size}</span> <span className="text-xs text-muted-foreground">now {stock}</span>
      </span>
      <input name={name} type="number" min={0} inputMode="numeric" aria-invalid={error ? true : undefined} className={inputClass} />
      {error ? <span className="text-xs text-destructive">{error}</span> : null}
    </label>
  );
}
