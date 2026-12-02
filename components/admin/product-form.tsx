"use client";

import { useState } from "react";
import { AdminForm, FormError, SelectField, SubmitButton, TextAreaField, TextField, useAdminForm } from "@/components/admin/form";
import { DeleteButton } from "@/components/admin/delete-button";
import { Panel } from "@/components/admin/page-parts";
import { deleteProduct, saveProduct } from "@/lib/admin/actions/products";
import type { AdminProduct, AdminSizeChart, CatalogDefinitions, CatalogSpec, SizeSystem } from "@/lib/admin/types";
import { cn } from "@/lib/utils";

const STATUS_OPTIONS = [
  { value: "draft", label: "Draft (not in the shop)" },
  { value: "active", label: "In the shop" },
  { value: "archived", label: "Archived (no longer sold)" },
];

const STRETCH_OPTIONS = [
  { value: "", label: "Not set" },
  { value: "stretch", label: "Stretch" },
  { value: "non-stretch", label: "Rigid (no stretch)" },
];

type ProductFormProps = {
  /** The product being edited, or null for a new one. */
  product: AdminProduct | null;
  charts: AdminSizeChart[];
  catalog: CatalogDefinitions;
};

/**
 * A product's details. Its category's kind of garment sets the specifications and the sizes it can have.
 * Colours, photos and stock are managed on the product's page once it is created.
 */
export function ProductForm({ product, charts, catalog }: ProductFormProps) {
  const [categoryId, setCategoryId] = useState<number>(product?.category_id ?? catalog.categories[0]?.id ?? 0);
  const kindOf = (id: number) => catalog.categories.find((c) => c.id === id)?.kind;
  const kind = catalog.types.find((t) => t.slug === kindOf(categoryId)) ?? catalog.types[0];

  const [sizeSystem, setSizeSystem] = useState<SizeSystem>(product?.size_system ?? kind.size_systems[0]);
  const [sizes, setSizes] = useState<string[]>(product && product.size_system !== "other" ? product.sizes : []);
  const [otherSizes, setOtherSizes] = useState(product?.size_system === "other" ? product.sizes.join(", ") : "");
  const systemSizes = catalog.size_systems.find((s) => s.key === sizeSystem)?.sizes ?? null;

  const chooseSystem = (system: SizeSystem) => {
    const all = catalog.size_systems.find((s) => s.key === system)?.sizes ?? null;
    // Other sizes start from the sizes ticked so far; a list keeps the ticked sizes it has.
    if (all === null && otherSizes === "") setOtherSizes(sizes.join(", "));
    setSizes((current) => (all ? current.filter((size) => all.includes(size)) : current));
    setSizeSystem(system);
  };
  const chooseCategory = (id: number) => {
    setCategoryId(id);
    const next = catalog.types.find((t) => t.slug === kindOf(id));
    if (next && !next.size_systems.includes(sizeSystem)) chooseSystem(next.size_systems[0]);
  };

  return (
    <AdminForm key={product?.updated_at ?? "new"} action={saveProduct} className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1fr)_300px]">
      {product ? <input type="hidden" name="id" value={product.id} /> : null}

      <div className="grid min-w-0 gap-6">
        <Panel>
          <div className="grid gap-4 sm:grid-cols-2">
            <TextField
              label="Name"
              name="name"
              defaultValue={product?.name}
              placeholder="e.g. Slim fit stretch jeans"
              fieldClassName="sm:col-span-2"
              className="h-12 text-lg font-medium"
            />
            <SelectField
              label="Department"
              name="department_id"
              defaultValue={String(product?.department_id ?? catalog.departments[0]?.id ?? "")}
              options={catalog.departments.map((d) => ({ value: String(d.id), label: d.name }))}
            />
            <SelectField
              label="Category"
              name="category_id"
              value={String(categoryId)}
              onChange={(event) => chooseCategory(Number(event.target.value))}
              options={catalog.categories.map((c) => ({ value: String(c.id), label: c.name }))}
              hint="Sets the details and sizes below."
            />
            <TextField label="Style no." name="style_no" defaultValue={product?.style_no ?? ""} placeholder="Optional, for staff" maxLength={40} />
          </div>
        </Panel>

        <Panel title="Details" description="Shown on the product page in this order. Pick a suggestion or type your own; leave empty what does not apply.">
          <div className="grid gap-4 sm:grid-cols-2">
            {kind.specs.map((spec) =>
              spec.key === "stretch" ? (
                <SelectField key={spec.key} label={spec.label} name="spec_stretch" defaultValue={product?.specs.stretch ?? ""} options={STRETCH_OPTIONS} />
              ) : (
                <SpecField key={spec.key} spec={spec} defaultValue={product?.specs[spec.key] ?? ""} />
              ),
            )}
          </div>
        </Panel>

        <Panel>
          <TextAreaField
            label="Description"
            name="description"
            defaultValue={product?.description ?? ""}
            rows={6}
            maxLength={5000}
            placeholder="What customers should know: the fabric, the fit, how it feels…"
            hint="Plain text. Leave an empty line between paragraphs."
          />
        </Panel>

        <Panel title="Sizes" description={product ? "Removing a size is only possible once it has no stock left." : undefined}>
          <div className="grid gap-4">
            {kind.size_systems.length > 1 ? (
              <SelectField
                label="Size system"
                name="size_system"
                value={sizeSystem}
                onChange={(event) => chooseSystem(event.target.value as SizeSystem)}
                options={kind.size_systems.map((key) => ({ value: key, label: catalog.size_systems.find((s) => s.key === key)?.label ?? key }))}
                fieldClassName="sm:max-w-xs"
              />
            ) : (
              <input type="hidden" name="size_system" value={sizeSystem} />
            )}
            {systemSizes ? (
              <>
                <input type="hidden" name="sizes" value={systemSizes.filter((size) => sizes.includes(size)).join(", ")} />
                <SizeChips
                  all={systemSizes}
                  selected={sizes}
                  onToggle={(size) => setSizes((current) => (current.includes(size) ? current.filter((s) => s !== size) : [...current, size]))}
                  hint={sizeSystem === "waist" ? "Waist in inches. Tick every size this product comes in." : "Tick every size this product comes in."}
                />
              </>
            ) : (
              <TextField
                label="Sizes"
                name="sizes"
                value={otherSizes}
                onChange={(event) => setOtherSizes(event.target.value)}
                placeholder="e.g. One size"
                hint="In order, separated by commas."
              />
            )}
            <SelectField
              key={sizeSystem}
              label="Size chart"
              name="size_chart_id"
              defaultValue={charts.some((chart) => chart.id === product?.size_chart_id && chart.size_system === sizeSystem) ? String(product?.size_chart_id) : ""}
              options={[{ value: "", label: "None" }, ...charts.filter((chart) => chart.size_system === sizeSystem).map((chart) => ({ value: String(chart.id), label: chart.name }))]}
              hint="Shown as the size guide. Charts for these sizes, managed under Size charts."
              fieldClassName="sm:max-w-sm"
            />
          </div>
        </Panel>
      </div>

      <div className="grid gap-6 lg:sticky lg:top-6">
        <Panel>
          <div className="grid gap-4">
            <TextField
              label="Price (Rs)"
              name="price"
              inputMode="numeric"
              defaultValue={product ? String(product.price_paisa / 100) : ""}
              placeholder="e.g. 2450"
              hint="The same for every colour and size."
            />
            <TextField
              label="Sale price (Rs)"
              name="sale_price"
              inputMode="numeric"
              defaultValue={product?.sale_price_paisa ? String(product.sale_price_paisa / 100) : ""}
              placeholder="Not on sale"
              hint="While it is set, customers pay it and see the price struck through. Clear it to end the sale."
            />
            {product ? (
              <SelectField label="Status" name="status" defaultValue={product.status} options={STATUS_OPTIONS} hint="To be in the shop, a product needs a shown colour with a photo." />
            ) : (
              <p className="text-sm text-muted-foreground">Saved as a draft. Add its colours, photos and stock next, then put it in the shop.</p>
            )}
            <FormError />
            <SubmitButton className="w-full">{product ? "Save product" : "Create product"}</SubmitButton>
          </div>
        </Panel>

        {product ? (
          <DeleteButton
            label="Delete product"
            title={`Delete “${product.name}”?`}
            description="Only possible without stock. The product, its colours and photos are removed. To stop selling a product, archive it instead."
            onConfirm={() => deleteProduct(product.id)}
          />
        ) : null}
      </div>
    </AdminForm>
  );
}

/** A spec with the kind's suggested values (a text field with a list, so other text is allowed too). */
function SpecField({ spec, defaultValue }: { spec: CatalogSpec; defaultValue: string }) {
  const listId = `suggestions-${spec.key}`;
  return (
    <>
      <TextField
        label={spec.label}
        name={`spec_${spec.key}`}
        defaultValue={defaultValue}
        list={spec.suggestions.length > 0 ? listId : undefined}
        placeholder={spec.suggestions.length > 0 ? `e.g. ${spec.suggestions.slice(0, 2).join(", ")}` : undefined}
        maxLength={spec.max}
        autoComplete="off"
      />
      {spec.suggestions.length > 0 ? (
        <datalist id={listId}>
          {spec.suggestions.map((value) => (
            <option key={value} value={value} />
          ))}
        </datalist>
      ) : null}
    </>
  );
}

/** Tick boxes for the sizes of a waist or letter system; the hidden "sizes" field carries the choice. */
function SizeChips({ all, selected, onToggle, hint }: { all: string[]; selected: string[]; onToggle: (size: string) => void; hint: string }) {
  const { state } = useAdminForm();
  const error = state.fields?.sizes;
  return (
    <fieldset className="grid gap-1.5" aria-describedby="sizes-note">
      <legend className="mb-1.5 text-sm font-medium">Sizes</legend>
      <div className="flex flex-wrap gap-1.5">
        {all.map((size) => (
          <label key={size} className="cursor-pointer">
            <input type="checkbox" className="peer sr-only" checked={selected.includes(size)} onChange={() => onToggle(size)} />
            <span className="inline-flex h-9 min-w-11 items-center justify-center rounded-lg border border-input bg-white px-2.5 font-mono text-sm transition-colors peer-checked:border-denim-900 peer-checked:bg-denim-900 peer-checked:text-white peer-focus-visible:ring-3 peer-focus-visible:ring-ring/40 hover:border-denim-300">
              {size}
            </span>
          </label>
        ))}
      </div>
      <p id="sizes-note" className={cn("leading-relaxed", error ? "text-sm text-destructive" : "text-xs text-muted-foreground")}>
        {error ?? (selected.length > 0 ? `${hint} ${selected.length} chosen.` : hint)}
      </p>
    </fieldset>
  );
}
