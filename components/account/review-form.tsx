"use client";

import { useEffect, useRef, useState } from "react";
import { ImagePlus, Star, X } from "lucide-react";
import { toast } from "sonner";
import { ActionForm, FormMessage, SubmitButton, TextAreaInput, TextInput, useActionForm } from "@/components/forms/action-form";
import { Button } from "@/components/ui/button";
import { submitReview } from "@/lib/account/actions/reviews";
import { prepareImage } from "@/lib/prepare-image";
import { cn } from "@/lib/utils";

const RATINGS = ["Poor", "Fair", "Good", "Very good", "Excellent"];

/** A chosen photo and the address of its preview (released when it is removed or the form goes away). */
type Picked = { file: File; url: string };

/** Writing a review of one product of a delivered order: stars, a title, the text and up to 3 photos. */
export function ReviewForm({ orderNo, orderKey, product }: { orderNo: string; orderKey: string | null; product: { slug: string; name: string } }) {
  const [open, setOpen] = useState(false);
  const [rating, setRating] = useState(0);
  const [photos, setPhotos] = useState<Picked[]>([]);
  const latest = useRef<Picked[]>([]);
  useEffect(() => {
    latest.current = photos;
  }, [photos]);
  // Previews are released when the form goes away.
  useEffect(() => () => latest.current.forEach((photo) => URL.revokeObjectURL(photo.url)), []);

  if (!open) {
    return (
      <Button variant="outline" size="sm" onClick={() => setOpen(true)}>
        <Star /> Write a review
      </Button>
    );
  }

  return (
    <ActionForm
      action={submitReview.bind(null, orderNo, orderKey)}
      prepare={async (form) => {
        // Photos are shrunk in the browser (phone photos are often 5–12 MB), then sent with the review.
        form.delete("photos");
        for (const photo of photos) form.append("photos", await prepareImage(photo.file, 1600, 600 * 1024));
        return form;
      }}
      onSuccess={(state) => {
        setOpen(false);
        if (state.message) toast.success(state.message);
      }}
      className="grid gap-5 rounded-2xl border border-border p-5"
    >
      <input type="hidden" name="product" value={product.slug} />
      <input type="hidden" name="rating" value={rating || ""} />
      <fieldset aria-describedby="rating-error">
        <legend className="mb-2 text-sm font-medium">
          Your rating of {product.name} <span className="text-stitch-600">*</span>
        </legend>
        <div role="radiogroup" aria-label="Rating" className="flex items-center gap-1">
          {RATINGS.map((label, index) => (
            <button
              key={label}
              type="button"
              role="radio"
              aria-checked={rating === index + 1}
              aria-label={`${index + 1} out of 5: ${label}`}
              onClick={() => setRating(index + 1)}
              className="rounded-md p-0.5"
            >
              <Star aria-hidden className={cn("size-7", index < rating ? "fill-stitch-500 text-stitch-500" : "text-cotton-300")} />
            </button>
          ))}
          <span className="ml-2 text-sm text-muted-foreground">{rating > 0 ? RATINGS[rating - 1] : ""}</span>
        </div>
        <FieldError name="rating" id="rating-error" />
      </fieldset>
      <TextInput label="Title" name="title" maxLength={120} placeholder="e.g. Perfect fit" hint="Optional." />
      <TextAreaInput label="Your review" name="body" required minLength={10} maxLength={2000} rows={4} placeholder="How is the fit, the fabric, the colour?" />
      <PhotoPicker photos={photos} onChange={setPhotos} />
      <p className="text-xs text-muted-foreground">Your review shows on the product&apos;s page with your first name and the initial of your last name.</p>
      <FormMessage />
      <div className="flex flex-wrap gap-3">
        <SubmitButton pendingLabel="Sending…" disabled={rating === 0}>
          Post review
        </SubmitButton>
        <Button type="button" variant="ghost" onClick={() => setOpen(false)}>
          Cancel
        </Button>
      </div>
    </ActionForm>
  );
}

function FieldError({ name, id }: { name: string; id: string }) {
  const { state } = useActionForm();
  const error = state.fields?.[name];
  return error ? (
    <p id={id} className="mt-2 text-sm text-destructive">
      {error}
    </p>
  ) : null;
}

/** Up to 3 photos, with previews and a way to remove each. */
function PhotoPicker({ photos, onChange }: { photos: Picked[]; onChange: (photos: Picked[]) => void }) {
  return (
    <div className="grid gap-2" aria-describedby="photos-error">
      <p className="text-sm font-medium">Photos</p>
      <div className="flex flex-wrap gap-2">
        {photos.map((photo, index) => (
          <div key={photo.url} className="relative size-20 overflow-hidden rounded-xl ring-1 ring-border">
            {/* eslint-disable-next-line @next/next/no-img-element -- a local preview of a file not uploaded yet */}
            <img src={photo.url} alt={`Photo ${index + 1}`} className="size-full object-cover" />
            <button
              type="button"
              aria-label={`Remove photo ${index + 1}`}
              onClick={() => {
                URL.revokeObjectURL(photo.url);
                onChange(photos.filter((_, position) => position !== index));
              }}
              className="absolute top-1 right-1 grid size-6 place-items-center rounded-full bg-white/90 shadow"
            >
              <X className="size-3.5" />
            </button>
          </div>
        ))}
        {photos.length < 3 ? (
          <label className="grid size-20 cursor-pointer place-items-center rounded-xl border border-dashed border-border text-muted-foreground hover:border-denim-300 hover:text-foreground">
            <ImagePlus aria-hidden className="size-5" />
            <span className="sr-only">Add photos</span>
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              multiple
              className="sr-only"
              onChange={(event) => {
                const chosen = [...(event.target.files ?? [])].slice(0, 3 - photos.length).map((file) => ({ file, url: URL.createObjectURL(file) }));
                onChange([...photos, ...chosen]);
                event.target.value = "";
              }}
            />
          </label>
        ) : null}
      </div>
      <p className="text-xs text-muted-foreground">Optional. Up to 3 photos of the piece.</p>
      <FieldError name="photos" id="photos-error" />
    </div>
  );
}
