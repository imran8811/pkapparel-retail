"use client";

import { useState, useTransition } from "react";
import { LoaderCircle, Undo2 } from "lucide-react";
import { toast } from "sonner";
import { ActionForm, FormMessage, SubmitButton, TextAreaInput, TextInput, useActionForm } from "@/components/forms/action-form";
import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { fieldClass } from "@/components/forms/styles";
import { cancelOrder, requestReturn } from "@/lib/account/actions/orders";
import { REFUND_METHOD_LABELS, type Order, type RefundMethod } from "@/lib/account/types";
import { formatPrice } from "@/lib/format";
import { cn } from "@/lib/utils";

/*
 * What the customer can do on an order's page. `orderKey`: the key from the order's email links on a guest's page;
 * null on the account's page.
 */

export function CancelOrderButton({ orderNo, orderKey }: { orderNo: string; orderKey: string | null }) {
  const [open, setOpen] = useState(false);
  const [pending, startTransition] = useTransition();

  return (
    <AlertDialog open={open} onOpenChange={setOpen}>
      <AlertDialogTrigger asChild>
        <Button variant="outline" size="sm">
          Cancel order
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Cancel order {orderNo}?</AlertDialogTitle>
          <AlertDialogDescription>We will not send it, and nothing is due. This cannot be undone: to buy these pieces later, place a new order.</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={pending}>Keep my order</AlertDialogCancel>
          <Button
            type="button"
            variant="destructive"
            disabled={pending}
            onClick={() =>
              startTransition(async () => {
                const result = await cancelOrder(orderNo, orderKey);
                if (result.status === "success") {
                  setOpen(false);
                  toast.success(result.message);
                } else {
                  toast.error(result.message ?? "The order could not be cancelled. Please try again.");
                }
              })
            }
          >
            {pending ? <LoaderCircle className="animate-spin" /> : null}
            Cancel order
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

/** A field's error from the form's last answer (for groups of controls without a single label). */
function GroupError({ name }: { name: string }) {
  const { state } = useActionForm();
  const error = state.fields?.[name];
  return error ? (
    <p id={`${name}-error`} className="text-sm text-destructive">
      {error}
    </p>
  ) : null;
}

/** Asking to return pieces of a delivered order: which pieces, why, and where to send the refund. */
export function ReturnRequestForm({ order, orderKey }: { order: Order; orderKey: string | null }) {
  const [open, setOpen] = useState(false);
  const [method, setMethod] = useState<RefundMethod | null>(null);
  const items = order.items.filter((item) => item.returnable > 0);

  if (!open) {
    return (
      <Button variant="outline" onClick={() => setOpen(true)}>
        <Undo2 /> Return pieces
      </Button>
    );
  }

  return (
    <ActionForm
      action={requestReturn.bind(null, order.order_no, orderKey)}
      onSuccess={(state) => {
        setOpen(false);
        if (state.message) toast.success(state.message);
      }}
      className="grid gap-6 rounded-2xl border border-border p-5 sm:p-6"
    >
      <fieldset className="grid gap-3" aria-describedby="items-error">
        <legend className="mb-3 text-sm font-medium">
          Pieces to return <span className="text-stitch-600">*</span>
        </legend>
        {items.map((item) => (
          <div key={item.id} className="flex items-center justify-between gap-4">
            <label htmlFor={`qty-${item.id}`} className="min-w-0 text-sm">
              <span className="font-medium">{item.product.name}</span>
              <span className="block text-muted-foreground">
                {item.color} · Size <span className="font-mono">{item.size}</span> · {formatPrice(item.price_paisa)} each
              </span>
            </label>
            <select id={`qty-${item.id}`} name={`qty-${item.id}`} data-field="items" defaultValue="0" className={cn(fieldClass, "w-20 shrink-0")}>
              {Array.from({ length: item.returnable + 1 }, (_, count) => (
                <option key={count} value={count}>
                  {count}
                </option>
              ))}
            </select>
          </div>
        ))}
        <GroupError name="items" />
      </fieldset>

      <TextAreaInput label="Why are you returning them?" name="reason" required maxLength={500} placeholder="e.g. Too small: I need one size bigger" />

      <fieldset className="grid gap-3" aria-describedby="refund_method-error">
        <legend className="mb-3 text-sm font-medium">
          Refund to <span className="text-stitch-600">*</span>
        </legend>
        <div className="grid grid-cols-2 gap-3">
          {(Object.keys(REFUND_METHOD_LABELS) as RefundMethod[]).map((value) => (
            <label
              key={value}
              className={cn(
                "flex cursor-pointer items-center gap-3 rounded-2xl border p-4 text-sm font-medium transition-colors",
                method === value ? "border-denim-900 bg-denim-50/60" : "border-border hover:border-denim-300",
              )}
            >
              <input type="radio" name="refund_method" value={value} checked={method === value} onChange={() => setMethod(value)} className="accent-denim-600" />
              {REFUND_METHOD_LABELS[value]}
            </label>
          ))}
        </div>
        <GroupError name="refund_method" />
      </fieldset>

      <div className="grid gap-5 sm:grid-cols-2">
        <TextInput
          label={`${method ? REFUND_METHOD_LABELS[method] : "Account"} number`}
          name="refund_account"
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          required
          defaultValue={order.phone}
          hint="The mobile number of the account."
        />
        <TextInput label="Account holder's name" name="refund_name" autoComplete="name" required defaultValue={order.name} />
      </div>

      <p className="text-sm text-muted-foreground">
        We check your request and email you how to send the pieces back. Once they arrive, we send your refund.
      </p>
      <FormMessage />
      <div className="flex flex-wrap gap-3">
        <SubmitButton pendingLabel="Sending…">Send return request</SubmitButton>
        <Button type="button" variant="ghost" onClick={() => setOpen(false)}>
          Cancel
        </Button>
      </div>
    </ActionForm>
  );
}
