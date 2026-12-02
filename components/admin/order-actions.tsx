"use client";

import { useState, type ReactNode } from "react";
import { BanIcon, CheckIcon, PackageIcon, TruckIcon, Undo2Icon } from "lucide-react";
import { AdminForm, FormError, SubmitButton, TextAreaField, TextField } from "@/components/admin/form";
import { ItemDialog } from "@/components/admin/item-dialog";
import { Button } from "@/components/ui/button";
import { addOrderNote, moveOrder, updateReturn } from "@/lib/admin/actions/orders";
import { REFUND_METHOD_LABELS, type OrderReturn, type OrderStatus } from "@/lib/account/types";
import { formatPrice } from "@/lib/format";

/** Suggested when shipping; any other courier can be typed (owner decision 2026-12-02). */
const COURIERS = ["TCS", "Leopards", "PostEx", "Trax", "M&P", "Call Courier", "BlueEx", "Pakistan Post"];

/** The next steps an order can take, each confirmed in a dialog (they cannot be undone, and most email the customer). */
export function OrderStepButtons({ id, status, totalPaisa }: { id: number; status: OrderStatus; totalPaisa: number }) {
  const packed = (
    <ItemDialog
      key="packed"
      title="Mark as packed?"
      description="The customer can no longer cancel it from their order's page."
      trigger={
        <Button size="sm" variant={status === "placed" ? "default" : "outline"}>
          <PackageIcon /> Mark as packed
        </Button>
      }
      action={moveOrder.bind(null, id, "packed")}
      submitLabel="Mark as packed"
    />
  );
  const shipped = (
    <ItemDialog
      key="shipped"
      title="Mark as shipped"
      description="The customer is emailed the courier and the tracking number."
      trigger={
        <Button size="sm" variant={status === "packed" ? "default" : "outline"}>
          <TruckIcon /> Mark as shipped
        </Button>
      }
      action={moveOrder.bind(null, id, "shipped")}
      submitLabel="Mark as shipped"
    >
      <TextField label="Courier" name="courier" list="couriers" autoComplete="off" hint="Pick one or type another." />
      <datalist id="couriers">
        {COURIERS.map((courier) => (
          <option key={courier} value={courier} />
        ))}
      </datalist>
      <TextField label="Tracking number" name="tracking_no" autoComplete="off" hint="Optional, but customers like to follow their parcel." />
    </ItemDialog>
  );
  const cancelled = (
    <ItemDialog
      key="cancelled"
      title="Cancel this order?"
      description="Its pieces go back in stock and the customer is emailed. This cannot be undone."
      destructive
      trigger={
        <Button size="sm" variant="ghost" className="text-destructive hover:bg-destructive/10">
          <BanIcon /> Cancel order
        </Button>
      }
      action={moveOrder.bind(null, id, "cancelled")}
      submitLabel="Cancel order"
    >
      <TextField label="Reason" name="reason" maxLength={255} placeholder="e.g. Out of stock" hint="Optional. Shown to the customer in the email and on their order's page." />
    </ItemDialog>
  );
  const delivered = (
    <ItemDialog
      key="delivered"
      title="Mark as delivered?"
      description={`Once the courier has delivered it and collected ${formatPrice(totalPaisa)}. The customer is emailed, and can return pieces for 7 days.`}
      trigger={
        <Button size="sm">
          <CheckIcon /> Mark as delivered
        </Button>
      }
      action={moveOrder.bind(null, id, "delivered")}
      submitLabel="Mark as delivered"
    />
  );
  const undelivered = (
    <ItemDialog
      key="undelivered"
      title="Mark as not delivered?"
      description="When the courier brings the parcel back. Its pieces go back in stock. This cannot be undone."
      destructive
      trigger={
        <Button size="sm" variant="outline">
          <Undo2Icon /> Came back undelivered
        </Button>
      }
      action={moveOrder.bind(null, id, "undelivered")}
      submitLabel="Mark as not delivered"
    >
      <TextField label="Reason" name="reason" maxLength={255} placeholder="e.g. Refused at the door" hint="Optional. Kept in the order's history." />
    </ItemDialog>
  );

  const steps: Partial<Record<OrderStatus, ReactNode[]>> = {
    placed: [packed, shipped, cancelled],
    packed: [shipped, cancelled],
    shipped: [delivered, undelivered],
  };
  return steps[status] ?? null;
}

/** A note in the order's history, for staff only. */
export function OrderNoteForm({ id }: { id: number }) {
  // A new form after each note, so the box is empty again.
  const [version, setVersion] = useState(0);
  return (
    <AdminForm key={version} action={addOrderNote.bind(null, id)} onSuccess={() => setVersion((current) => current + 1)} className="grid gap-3">
      <TextAreaField label="Add a note" name="note" rows={2} maxLength={500} hint="For staff only: the customer does not see it." />
      <FormError />
      <div>
        <SubmitButton size="sm" variant="outline">
          Add note
        </SubmitButton>
      </div>
    </AdminForm>
  );
}

/** A return's next step. `returnAddress`: a suggested note telling the customer where to send the pieces. */
export function ReturnStepButtons({ item, returnAddress }: { item: OrderReturn; returnAddress: string }) {
  const method = REFUND_METHOD_LABELS[item.refund_method] ?? item.refund_method;

  switch (item.status) {
    case "requested":
      return (
        <>
          <ItemDialog
            title="Approve this return?"
            description="The customer is emailed your note: tell them how to send the pieces back."
            trigger={<Button size="sm">Approve</Button>}
            action={updateReturn.bind(null, item.id, "approve")}
            submitLabel="Approve"
          >
            <TextAreaField label="How to send the pieces back" name="note" rows={4} maxLength={500} defaultValue={returnAddress} />
          </ItemDialog>
          <ItemDialog
            title="Reject this return?"
            description="The customer is emailed your reason. This cannot be undone."
            destructive
            trigger={
              <Button size="sm" variant="ghost" className="text-destructive hover:bg-destructive/10">
                Reject
              </Button>
            }
            action={updateReturn.bind(null, item.id, "reject")}
            submitLabel="Reject"
          >
            <TextAreaField label="Why (shown to the customer)" name="note" rows={3} maxLength={500} />
          </ItemDialog>
        </>
      );
    case "approved":
      return (
        <ItemDialog
          title="Mark the pieces as received?"
          description="Check them first: they go back in stock and can be sold again. A damaged piece can be taken out of stock afterwards on its product's page."
          trigger={<Button size="sm">Mark as received</Button>}
          action={updateReturn.bind(null, item.id, "receive")}
          submitLabel="Mark as received"
        />
      );
    case "received":
      return (
        <ItemDialog
          title="Record the refund"
          description={`First send the refund by ${method} to ${item.refund_account} (${item.refund_name}), then record it here. The customer is emailed.`}
          trigger={<Button size="sm">Record the refund</Button>}
          action={updateReturn.bind(null, item.id, "refund")}
          submitLabel="Record refund"
        >
          <TextField
            label="Amount sent (Rs)"
            name="refund"
            inputMode="numeric"
            defaultValue={String(Math.floor(item.items_paisa / 100))}
            hint={`The returned pieces cost ${formatPrice(item.items_paisa)}.`}
          />
          <TextField label="Transaction ID" name="reference" autoComplete="off" maxLength={80} hint={`From the ${method} receipt. Emailed to the customer.`} />
        </ItemDialog>
      );
    default:
      return null;
  }
}
