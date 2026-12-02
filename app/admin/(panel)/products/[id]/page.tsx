import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeftIcon, ExternalLinkIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ColorManager } from "@/components/admin/color-manager";
import { PageHeader } from "@/components/admin/page-parts";
import { ProductForm } from "@/components/admin/product-form";
import { StockPanel } from "@/components/admin/stock-panel";
import { ApiError } from "@/lib/api";
import { adminApi } from "@/lib/admin/session";
import type { AdminProduct, AdminSizeChart, CatalogDefinitions, StockMovement } from "@/lib/admin/types";
import { productUrl } from "@/lib/shop";

export const metadata: Metadata = { title: "Edit product" };

export default async function EditProductPage({ params }: PageProps<"/admin/products/[id]">) {
  const { id } = await params;
  if (!/^\d+$/.test(id)) notFound();
  const [product, history, charts, catalog] = await Promise.all([
    adminApi<AdminProduct>(`/v1/admin/products/${id}`).catch((error: unknown) => {
      if (error instanceof ApiError && error.status === 404) notFound();
      throw error;
    }),
    adminApi<StockMovement[]>(`/v1/admin/products/${id}/stock-movements`).catch(() => []),
    adminApi<AdminSizeChart[]>("/v1/admin/size-charts"),
    adminApi<CatalogDefinitions>("/v1/admin/catalog"),
  ]);

  return (
    <>
      <Link href="/admin/products" className="mb-2 inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeftIcon className="size-3.5" /> Products
      </Link>
      <PageHeader
        title={product.name}
        description={`Web address: ${productUrl(product.slug)}`}
        actions={
          product.status === "active" ? (
            <Button asChild variant="outline" size="sm">
              <Link href={productUrl(product.slug)} target="_blank">
                <ExternalLinkIcon /> View in the shop
              </Link>
            </Button>
          ) : null
        }
      />
      <div className="grid gap-6">
        <ColorManager product={product} />
        <StockPanel product={product} history={history} />
        <ProductForm product={product} charts={charts} catalog={catalog} />
      </div>
    </>
  );
}
