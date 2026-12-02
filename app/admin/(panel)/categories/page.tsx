import type { Metadata } from "next";
import { PageHeader } from "@/components/admin/page-parts";
import { SectionManager } from "@/components/admin/section-manager";
import { adminApi } from "@/lib/admin/session";
import type { AdminCategory, AdminDepartment, CatalogDefinitions } from "@/lib/admin/types";

export const metadata: Metadata = { title: "Departments & categories" };

export default async function CategoriesPage() {
  const [departments, categories, catalog] = await Promise.all([
    adminApi<AdminDepartment[]>("/v1/admin/departments"),
    adminApi<AdminCategory[]>("/v1/admin/categories"),
    adminApi<CatalogDefinitions>("/v1/admin/catalog"),
  ]);

  return (
    <>
      <PageHeader title="Departments & categories" description="How the shop is organised: its menus and pages follow these, in this order." />
      <SectionManager departments={departments} categories={categories} kinds={catalog.types} />
    </>
  );
}
