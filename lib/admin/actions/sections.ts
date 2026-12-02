"use server";

import { refresh, updateTag } from "next/cache";
import { adminApi } from "@/lib/admin/session";
import { errorState, number, optional, success, text, type FormState } from "@/lib/forms";

/* Departments and categories. Their names and order show in the shop's menus at once. */

async function save(path: string, id: number | null, body: Record<string, unknown>, label: string): Promise<FormState> {
  try {
    await adminApi(id ? `${path}/${id}` : path, { method: id ? "PUT" : "POST", body });
  } catch (error) {
    return errorState(error);
  }
  updateTag("catalog");
  refresh();
  return success(id ? `${label} saved.` : `${label} added.`);
}

async function remove(path: string, label: string): Promise<FormState> {
  try {
    await adminApi(path, { method: "DELETE" });
  } catch (error) {
    return errorState(error);
  }
  updateTag("catalog");
  refresh();
  return success(`${label} deleted.`);
}

export async function saveDepartment(_previous: FormState, form: FormData): Promise<FormState> {
  const body = { name: text(form, "name"), possessive: optional(form, "possessive"), sort_order: number(form, "sort_order") };
  return save("/v1/admin/departments", number(form, "id"), body, body.name || "Department");
}

export async function deleteDepartment(id: number): Promise<FormState> {
  return remove(`/v1/admin/departments/${id}`, "Department");
}

export async function saveCategory(_previous: FormState, form: FormData): Promise<FormState> {
  const body = { name: text(form, "name"), kind: text(form, "kind"), sort_order: number(form, "sort_order") };
  return save("/v1/admin/categories", number(form, "id"), body, body.name || "Category");
}

export async function deleteCategory(id: number): Promise<FormState> {
  return remove(`/v1/admin/categories/${id}`, "Category");
}
