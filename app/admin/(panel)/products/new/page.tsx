import type { Metadata } from "next";
import { PageHeader } from "@/components/admin/page-parts";
import { ProductForm } from "@/components/admin/product-form";
import { adminApi } from "@/lib/admin/session";
import type { AdminSizeChart, CatalogDefinitions } from "@/lib/admin/types";

export const metadata: Metadata = { title: "New product" };

export default async function NewProductPage() {
  const [charts, catalog] = await Promise.all([adminApi<AdminSizeChart[]>("/v1/admin/size-charts"), adminApi<CatalogDefinitions>("/v1/admin/catalog")]);

  return (
    <>
      <PageHeader title="New product" />
      <ProductForm product={null} charts={charts} catalog={catalog} />
    </>
  );
}
