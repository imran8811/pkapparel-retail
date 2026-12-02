"use server";

import { refresh, updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { adminApi } from "@/lib/admin/session";
import { checked, errorState, failure, jsonList, number, optional, success, text, type FormState } from "@/lib/forms";
import type { AdminProduct } from "@/lib/admin/types";

/*
 * Products and their colours. Prices are typed in whole rupees and sent in paisa. Every change refreshes the shop
 * ("catalog") and this admin page.
 */

/** The form's spec_* fields (which ones depends on the category's kind) as {key: value or null}. */
function specFields(form: FormData): Record<string, string | null> {
  const keys = [...new Set([...form.keys()].filter((key) => key.startsWith("spec_")))];
  return Object.fromEntries(keys.map((key) => [key.slice("spec_".length), optional(form, key)]));
}

/** The API checks some fields under other names than the form uses. */
function renameFields(state: FormState): FormState {
  if (!state.fields) return state;
  const fields: Record<string, string> = {};
  for (const [name, message] of Object.entries(state.fields)) {
    const spec = /^specs\.(\w+)$/.exec(name)?.[1];
    fields[spec ? `spec_${spec}` : name === "price_paisa" ? "price" : name === "sale_price_paisa" ? "sale_price" : name] = message;
  }
  return { ...state, fields };
}

function saved(): void {
  updateTag("catalog");
  refresh();
}

export async function saveProduct(_previous: FormState, form: FormData): Promise<FormState> {
  const id = number(form, "id");
  const price = number(form, "price");
  if (price === null || !Number.isInteger(price) || price < 1) {
    return failure("Please check the highlighted fields.", { price: "Enter the price in whole rupees, e.g. 2450." });
  }
  const sale = number(form, "sale_price");
  if (sale !== null && (!Number.isInteger(sale) || sale < 1)) {
    return failure("Please check the highlighted fields.", { sale_price: "Enter the sale price in whole rupees, e.g. 1999, or leave it empty." });
  }

  const body = {
    name: text(form, "name"),
    style_no: optional(form, "style_no"),
    department_id: number(form, "department_id"),
    category_id: number(form, "category_id"),
    specs: specFields(form),
    description: text(form, "description"),
    size_system: text(form, "size_system"),
    sizes: text(form, "sizes").split(/[,;\n]/).map((size) => size.trim()).filter(Boolean),
    size_chart_id: number(form, "size_chart_id"),
    price_paisa: price * 100,
    sale_price_paisa: sale === null ? null : sale * 100,
    ...(id ? { status: text(form, "status") } : {}),
  };

  let product: AdminProduct;
  try {
    product = await adminApi<AdminProduct>(id ? `/v1/admin/products/${id}` : "/v1/admin/products", { method: id ? "PUT" : "POST", body });
  } catch (error) {
    return renameFields(errorState(error));
  }
  saved();

  if (!id) return { ...success("Product created as a draft. Add its colours with photos, then its stock."), redirectTo: `/admin/products/${product.id}` };
  return success(product.status === "active" ? "Product saved. It is in the shop." : "Product saved.");
}

export async function deleteProduct(id: number): Promise<FormState> {
  try {
    await adminApi(`/v1/admin/products/${id}`, { method: "DELETE" });
  } catch (error) {
    return errorState(error);
  }
  updateTag("catalog");
  redirect("/admin/products");
}

export async function saveColor(productId: number, _previous: FormState, form: FormData): Promise<FormState> {
  const id = number(form, "id");
  const body = {
    name: text(form, "name"),
    hex: optional(form, "hex"),
    is_active: checked(form, "is_active"),
    sort_order: number(form, "sort_order"),
    images: jsonList<{ path: string; alt: string }>(form, "images"),
  };

  try {
    await adminApi(id ? `/v1/admin/product-colors/${id}` : `/v1/admin/products/${productId}/colors`, { method: id ? "PUT" : "POST", body });
  } catch (error) {
    return errorState(error);
  }
  saved();
  return success(id ? `${body.name} saved.` : `${body.name} added.`);
}

export async function deleteColor(id: number): Promise<FormState> {
  try {
    await adminApi(`/v1/admin/product-colors/${id}`, { method: "DELETE" });
  } catch (error) {
    return errorState(error);
  }
  saved();
  return success("Colour deleted.");
}
