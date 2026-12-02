"use server";

import { refresh, updateTag } from "next/cache";
import { adminApi } from "@/lib/admin/session";
import { errorState, jsonList, number, optional, success, text, type FormState } from "@/lib/forms";

/** Size charts: shown on the product pages that use them. */
export async function saveSizeChart(_previous: FormState, form: FormData): Promise<FormState> {
  const id = number(form, "id");
  const body = {
    name: text(form, "name"),
    size_system: text(form, "size_system"),
    unit: text(form, "unit"),
    measurements: jsonList<string>(form, "measurements"),
    size_rows: jsonList<{ size: string; values: string[] }>(form, "size_rows"),
    note: optional(form, "note"),
  };
  try {
    await adminApi(id ? `/v1/admin/size-charts/${id}` : "/v1/admin/size-charts", { method: id ? "PUT" : "POST", body });
  } catch (error) {
    return errorState(error);
  }
  updateTag("catalog");
  refresh();
  return success(id ? "Size chart saved." : "Size chart added.");
}

export async function deleteSizeChart(id: number): Promise<FormState> {
  try {
    await adminApi(`/v1/admin/size-charts/${id}`, { method: "DELETE" });
  } catch (error) {
    return errorState(error);
  }
  updateTag("catalog");
  refresh();
  return success("Size chart deleted.");
}
