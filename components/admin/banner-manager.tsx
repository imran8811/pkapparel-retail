"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { ImagePlusIcon, Loader2Icon, PencilIcon, PlusIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SwitchField, TextField, useAdminForm } from "@/components/admin/form";
import { DeleteButton } from "@/components/admin/delete-button";
import { useImageUpload } from "@/components/admin/image-upload";
import { ItemDialog } from "@/components/admin/item-dialog";
import { Pill } from "@/components/admin/page-parts";
import { deleteBanner, saveBanner } from "@/lib/admin/actions/marketing";
import type { Banner } from "@/lib/admin/types";
import { mediaSrc } from "@/lib/media";

export function AddBannerButton() {
  return (
    <ItemDialog
      title="New banner"
      description="The first banner fills the top of the home page; the others show below it, two side by side."
      action={saveBanner}
      submitLabel="Add banner"
      trigger={
        <Button size="sm">
          <PlusIcon /> New banner
        </Button>
      }
    >
      <BannerFields banner={null} />
    </ItemDialog>
  );
}

export function BannerRows({ banners }: { banners: Banner[] }) {
  return (
    <ul className="grid gap-3">
      {banners.map((banner, index) => (
        <li key={banner.id} className="flex flex-wrap items-center gap-4 rounded-2xl border bg-white p-3 sm:p-4">
          <div className="relative aspect-[16/9] w-40 shrink-0 overflow-hidden rounded-xl bg-cotton-100">
            <Image src={mediaSrc(banner.image.path)} alt="" fill sizes="160px" className="object-cover" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="font-medium">{banner.title}</p>
            {banner.text ? <p className="text-sm text-muted-foreground">{banner.text}</p> : null}
            <p className="mt-1 text-xs text-muted-foreground">
              {banner.link ? `${banner.button_label ?? "Link"} → ${banner.link}` : "No link"} · position {banner.position}
            </p>
          </div>
          {banner.is_active ? <Pill tone="green">{index === 0 ? "Top of the home page" : "On the home page"}</Pill> : <Pill tone="muted">Off</Pill>}
          <div className="flex">
            <ItemDialog
              title="Edit the banner"
              action={saveBanner}
              trigger={
                <Button variant="ghost" size="icon-sm" aria-label={`Edit ${banner.title}`}>
                  <PencilIcon />
                </Button>
              }
            >
              <input type="hidden" name="id" value={banner.id} />
              <BannerFields banner={banner} />
            </ItemDialog>
            <DeleteButton iconOnly label={`Delete ${banner.title}`} title={`Delete “${banner.title}”?`} description="It is removed from the home page, with its image." onConfirm={() => deleteBanner(banner.id)} />
          </div>
        </li>
      ))}
    </ul>
  );
}

function BannerFields({ banner }: { banner: Banner | null }) {
  return (
    <>
      <BannerImage initial={banner?.image.path ?? null} />
      <TextField label="Title" name="title" defaultValue={banner?.title} maxLength={120} placeholder="e.g. The Eid sale is on" />
      <TextField label="Text" name="text" defaultValue={banner?.text ?? ""} maxLength={250} placeholder="e.g. Up to 30% off jeans until Sunday" hint="Optional." />
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField label="Button text" name="button_label" defaultValue={banner?.button_label ?? ""} maxLength={40} placeholder="e.g. Shop the sale" hint="Optional; needs a link." />
        <TextField label="Link" name="link" defaultValue={banner?.link ?? ""} maxLength={255} placeholder="e.g. /men/jeans-pants" hint="A page of the shop, or https://…" />
      </div>
      <TextField label="Position" name="position" type="number" defaultValue={banner ? String(banner.position) : ""} placeholder="At the end" hint="Lower numbers come first. The first banner fills the top of the home page." fieldClassName="sm:max-w-xs" />
      <SwitchField label="On the home page" name="is_active" defaultChecked={banner?.is_active ?? true} />
    </>
  );
}

/** The banner's image: uploaded (shrunk in the browser first), previewed, and sent as its path. */
function BannerImage({ initial }: { initial: string | null }) {
  const [path, setPath] = useState<string | null>(initial);
  const input = useRef<HTMLInputElement>(null);
  const { state } = useAdminForm();
  const { busy, error, upload } = useImageUpload(setPath, "banners");
  const fieldError = error ?? state.fields?.image;

  return (
    <div className="grid gap-2">
      <p className="text-sm font-medium">Image</p>
      <input type="hidden" name="image" value={path ?? ""} />
      <button
        type="button"
        onClick={() => input.current?.click()}
        disabled={busy}
        className="relative grid aspect-[16/9] w-full place-items-center overflow-hidden rounded-xl border border-dashed bg-cotton-50 text-sm text-muted-foreground hover:border-denim-300"
      >
        {path ? <Image src={mediaSrc(path)} alt="" fill sizes="560px" className="object-cover" /> : null}
        <span className="relative inline-flex items-center gap-2 rounded-full bg-white/90 px-3 py-1.5 shadow-sm">
          {busy ? <Loader2Icon className="size-4 animate-spin" /> : <ImagePlusIcon className="size-4" />}
          {busy ? "Uploading…" : path ? "Change the image" : "Choose an image"}
        </span>
      </button>
      <input
        ref={input}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        className="sr-only"
        tabIndex={-1}
        onChange={(event) => {
          const file = event.target.files?.[0];
          if (file) void upload(file);
          event.target.value = "";
        }}
      />
      {fieldError ? <p className="text-sm text-destructive">{fieldError}</p> : <p className="text-xs text-muted-foreground">A wide photo, at least 1600 px across. Text is placed on its left side.</p>}
    </div>
  );
}
