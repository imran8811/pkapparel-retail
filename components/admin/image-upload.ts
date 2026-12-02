"use client";

import { useState } from "react";
import { uploadImage } from "@/lib/admin/actions/uploads";
import { prepareImage } from "@/lib/prepare-image";

/** Shrinks a photo in the browser, then uploads it (to product photos or banners); reports the stored path or an error. */
export function useImageUpload(onUploaded: (path: string) => void, folder: "products" | "banners" = "products") {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function upload(file: File) {
    setBusy(true);
    setError(null);
    try {
      const data = new FormData();
      data.set("folder", folder);
      data.set("file", await prepareImage(file));
      const result = await uploadImage(data);
      if (result.ok) onUploaded(result.upload.path);
      else setError(result.error);
    } catch {
      setError("The upload failed. Check your connection and try again.");
    } finally {
      setBusy(false);
    }
  }

  return { busy, error, upload };
}
