"use client";

import { PencilIcon, PlusIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SelectField, TextField } from "@/components/admin/form";
import { DeleteButton } from "@/components/admin/delete-button";
import { ItemDialog } from "@/components/admin/item-dialog";
import { Panel } from "@/components/admin/page-parts";
import { deleteCategory, deleteDepartment, saveCategory, saveDepartment } from "@/lib/admin/actions/sections";
import type { AdminCategory, AdminDepartment, CatalogKind } from "@/lib/admin/types";

/** The shop's departments (Men, Women…) and categories (Jeans pants, T-shirts…). */
export function SectionManager({ departments, categories, kinds }: { departments: AdminDepartment[]; categories: AdminCategory[]; kinds: CatalogKind[] }) {
  const kindLabel = (slug: string) => kinds.find((kind) => kind.slug === slug)?.label ?? slug;

  return (
    <div className="grid items-start gap-6 lg:grid-cols-2">
      <Panel title="Departments" description="Each has a page at its own address, e.g. /men. A category shows in a department's menu once it has a product there.">
        <ul className="grid gap-2">
          {departments.map((department) => (
            <Row
              key={department.id}
              name={department.name}
              details={`/${department.slug} · ${department.products} product${department.products === 1 ? "" : "s"}`}
              edit={
                <ItemDialog title={`Edit ${department.name}`} action={saveDepartment} trigger={<EditButton name={department.name} />}>
                  <input type="hidden" name="id" value={department.id} />
                  <DepartmentFields department={department} />
                </ItemDialog>
              }
              remove={
                <DeleteButton
                  iconOnly
                  label={`Delete ${department.name}`}
                  title={`Delete ${department.name}?`}
                  description="Only possible without products. Its page is removed from the shop."
                  onConfirm={() => deleteDepartment(department.id)}
                />
              }
            />
          ))}
        </ul>
        <ItemDialog
          title="Add a department"
          action={saveDepartment}
          submitLabel="Add department"
          trigger={
            <Button size="sm" variant="outline" className="mt-4">
              <PlusIcon /> Add department
            </Button>
          }
        >
          <DepartmentFields department={null} />
        </ItemDialog>
      </Panel>

      <Panel title="Categories" description="A category's kind of garment sets the details and sizes of its products.">
        <ul className="grid gap-2">
          {categories.map((category) => (
            <Row
              key={category.id}
              name={category.name}
              details={`/…/${category.slug} · details of ${kindLabel(category.kind).toLowerCase()} · ${category.products} product${category.products === 1 ? "" : "s"}`}
              edit={
                <ItemDialog title={`Edit ${category.name}`} action={saveCategory} trigger={<EditButton name={category.name} />}>
                  <input type="hidden" name="id" value={category.id} />
                  <CategoryFields category={category} kinds={kinds} />
                </ItemDialog>
              }
              remove={
                <DeleteButton
                  iconOnly
                  label={`Delete ${category.name}`}
                  title={`Delete ${category.name}?`}
                  description="Only possible without products."
                  onConfirm={() => deleteCategory(category.id)}
                />
              }
            />
          ))}
        </ul>
        <ItemDialog
          title="Add a category"
          action={saveCategory}
          submitLabel="Add category"
          trigger={
            <Button size="sm" variant="outline" className="mt-4">
              <PlusIcon /> Add category
            </Button>
          }
        >
          <CategoryFields category={null} kinds={kinds} />
        </ItemDialog>
      </Panel>
    </div>
  );
}

function Row({ name, details, edit, remove }: { name: string; details: string; edit: React.ReactNode; remove: React.ReactNode }) {
  return (
    <li className="flex items-center gap-3 rounded-xl border bg-white px-3 py-2.5">
      <div className="min-w-0 flex-1">
        <p className="font-medium">{name}</p>
        <p className="truncate text-xs text-muted-foreground">{details}</p>
      </div>
      <div className="flex shrink-0">
        {edit}
        {remove}
      </div>
    </li>
  );
}

function EditButton({ name }: { name: string }) {
  return (
    <Button variant="ghost" size="icon-sm" aria-label={`Edit ${name}`}>
      <PencilIcon />
    </Button>
  );
}

function DepartmentFields({ department }: { department: AdminDepartment | null }) {
  return (
    <>
      <TextField
        label="Name"
        name="name"
        defaultValue={department?.name}
        placeholder="e.g. Kids"
        maxLength={60}
        hint={department ? `Its address stays /${department.slug}.` : "Its address is made from the name, e.g. /kids, and stays when the name changes."}
      />
      <TextField label="Name in titles" name="possessive" defaultValue={department?.possessive} placeholder="Made from the name, e.g. Kids'" maxLength={60} hint="As in “Men's jeans pants”." />
      <TextField label="Order" name="sort_order" type="number" min={0} defaultValue={department?.sort_order} placeholder="At the end" hint="Lower numbers come first in the menus." />
    </>
  );
}

function CategoryFields({ category, kinds }: { category: AdminCategory | null; kinds: CatalogKind[] }) {
  return (
    <>
      <TextField
        label="Name"
        name="name"
        defaultValue={category?.name}
        placeholder="e.g. Cargo shorts"
        maxLength={60}
        hint={category ? `Its address stays …/${category.slug}.` : "Its address is made from the name and stays when the name changes."}
      />
      <SelectField
        label="Details and sizes like"
        name="kind"
        defaultValue={category?.kind ?? kinds[0]?.slug}
        options={kinds.map((kind) => ({ value: kind.slug, label: kind.label }))}
        hint="e.g. cargo shorts have the details and sizes of jeans shorts."
      />
      <TextField label="Order" name="sort_order" type="number" min={0} defaultValue={category?.sort_order} placeholder="At the end" hint="Lower numbers come first in the menus." />
    </>
  );
}
