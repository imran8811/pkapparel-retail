import type { Metadata } from "next";
import { PageHeader } from "@/components/admin/page-parts";
import { SettingsForms } from "@/components/admin/settings-forms";
import { adminApi } from "@/lib/admin/session";
import type { AdminSettings } from "@/lib/admin/types";

export const metadata: Metadata = { title: "Company & delivery" };

export default async function SettingsPage() {
  const settings = await adminApi<AdminSettings>("/v1/admin/settings");

  return (
    <>
      <PageHeader title="Company & delivery" description="Each section saves on its own." />
      <SettingsForms settings={settings} />
    </>
  );
}
