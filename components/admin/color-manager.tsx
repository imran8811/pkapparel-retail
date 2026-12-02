"use client";

import { useState } from "react";
import Image from "next/image";
import { ImageIcon, PencilIcon, PlusIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SwitchField, TextField } from "@/components/admin/form";
import { DeleteButton } from "@/components/admin/delete-button";
import { ItemDialog } from "@/components/admin/item-dialog";
import { Panel, Pill } from "@/components/admin/page-parts";
import { PhotoList } from "@/components/admin/photo-list";
import { inputClass } from "@/components/admin/styles";
import { deleteColor, saveColor } from "@/lib/admin/actions/products";
import type { AdminColor, AdminProduct } from "@/lib/admin/types";
import { cn } from "@/lib/utils";

/** The colours of a product, each with a swatch and photos. The shop shows the colours that are switched on and have a photo. */
export function ColorManager({ product }: { product: AdminProduct }) {
  const action = saveColor.bind(null, product.id);

  return (
    <Panel title="Colours" description="Each colour has its own photos and stock. The first photo is the one in lists.">
      {product.colors.length === 0 ? <p className="mb-4 text-sm text-muted-foreground">No colours yet. Add the first one with its photos.</p> : null}
      <ul className="grid gap-3">
        {product.colors.map((color) => {
          const stock = color.stock.reduce((sum, size) => sum + size.stock, 0);
          return (
            <li key={color.id} className="flex items-center gap-4 rounded-xl border bg-white p-3">
              <div className="relative aspect-[3/4] w-14 shrink-0 overflow-hidden rounded-lg bg-cotton-100">
                {color.images[0] ? (
                  <Image src={`/${color.images[0].path}`} alt="" fill sizes="56px" className="object-cover" />
                ) : (
                  <ImageIcon className="absolute inset-0 m-auto size-5 text-muted-foreground" />
                )}
              </div>
              <span className="size-5 shrink-0 rounded-full ring-1 ring-black/10" style={{ backgroundColor: color.hex ?? "#c8d8f4" }} />
              <div className="min-w-0 flex-1">
                <p className="font-medium">{color.name}</p>
                <p className="text-xs text-muted-foreground">
                  {color.images.length} photo{color.images.length === 1 ? "" : "s"} · {stock} in stock
                </p>
              </div>
              {color.is_active ? null : <Pill tone="neutral">Hidden</Pill>}
              {color.images.length === 0 ? <Pill tone="orange">No photo</Pill> : null}
              <div className="flex shrink-0">
                <ItemDialog
                  title={`Edit ${color.name}`}
                  action={action}
                  trigger={
                    <Button variant="ghost" size="icon-sm" aria-label={`Edit ${color.name}`}>
                      <PencilIcon />
                    </Button>
                  }
                >
                  <input type="hidden" name="id" value={color.id} />
                  <ColorFields color={color} />
                </ItemDialog>
                <DeleteButton
                  iconOnly
                  label={`Delete ${color.name}`}
                  title={`Delete ${color.name}?`}
                  description="Only possible without stock. The colour and its photos are removed. To stop showing it, switch it off instead."
                  onConfirm={() => deleteColor(color.id)}
                />
              </div>
            </li>
          );
        })}
      </ul>
      <div className="mt-4">
        <ItemDialog
          title="Add a colour"
          action={action}
          submitLabel="Add colour"
          trigger={
            <Button size="sm" variant="outline">
              <PlusIcon /> Add colour
            </Button>
          }
        >
          <ColorFields color={null} />
        </ItemDialog>
      </div>
    </Panel>
  );
}

function ColorFields({ color }: { color: AdminColor | null }) {
  const [hex, setHex] = useState(color?.hex ?? "#4a6fa5");

  return (
    <>
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField label="Colour name" name="name" defaultValue={color?.name} placeholder="e.g. Mid blue" maxLength={80} />
        <div className="grid gap-1.5">
          <label htmlFor="field-hex" className="text-sm font-medium">
            Swatch colour
          </label>
          <div className="flex items-center gap-2">
            <input type="color" value={hex} onChange={(event) => setHex(event.target.value)} aria-label="Pick the swatch colour" className="h-10 w-12 cursor-pointer rounded-lg border bg-white p-1" />
            <input id="field-hex" name="hex" value={hex} onChange={(event) => setHex(event.target.value)} className={cn(inputClass, "font-mono")} maxLength={7} />
          </div>
        </div>
      </div>

      <div>
        <p className="mb-2 text-sm font-medium">Photos</p>
        <PhotoList name="images" initial={color?.images.map(({ path, alt }) => ({ path, alt })) ?? []} columns="grid-cols-2 sm:grid-cols-3" aspect="aspect-[3/4]" />
      </div>

      <div className="grid items-start gap-4 border-t pt-4 sm:grid-cols-2">
        <TextField label="Order" name="sort_order" type="number" min={0} defaultValue={color?.sort_order} placeholder="At the end" hint="Lower numbers come first." />
        <div className="sm:pt-9">
          <SwitchField label="Show in the shop" name="is_active" defaultChecked={color?.is_active ?? true} />
        </div>
      </div>
    </>
  );
}
