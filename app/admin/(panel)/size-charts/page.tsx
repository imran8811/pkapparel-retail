import type { Metadata } from "next";
import { PageHeader } from "@/components/admin/page-parts";
import { SizeChartManager } from "@/components/admin/size-chart-manager";
import { adminApi } from "@/lib/admin/session";
import type { AdminSizeChart, CatalogDefinitions } from "@/lib/admin/types";

export const metadata: Metadata = { title: "Size charts" };

export default async function SizeChartsPage() {
  const [charts, catalog] = await Promise.all([adminApi<AdminSizeChart[]>("/v1/admin/size-charts"), adminApi<CatalogDefinitions>("/v1/admin/catalog")]);

  return (
    <>
      <PageHeader
        title="Size charts"
        description="Garment measurements per size, shown as the size guide on product pages. Choose a chart in each product's sizes; a product can use the charts for its own sizes (waist, letter or other)."
      />
      <SizeChartManager charts={charts} systems={catalog.size_systems} />
    </>
  );
}
