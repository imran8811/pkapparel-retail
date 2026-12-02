"use client";

import { useState, useTransition } from "react";
import { Loader2Icon, MailCheckIcon, PencilIcon, PlusIcon, SendIcon } from "lucide-react";
import { toast } from "sonner";
import { AdminForm, FormError, SubmitButton, TextAreaField, TextField } from "@/components/admin/form";
import { DeleteButton } from "@/components/admin/delete-button";
import { ItemDialog } from "@/components/admin/item-dialog";
import { Pill } from "@/components/admin/page-parts";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { deleteNewsletter, saveNewsletter, sendNewsletter, sendTestNewsletter } from "@/lib/admin/actions/marketing";
import { saveSettings } from "@/lib/admin/actions/settings";
import { formatDateTime } from "@/lib/admin/time";
import type { Newsletter } from "@/lib/admin/types";
import type { FormState } from "@/lib/form-state";

export function NewNewsletterButton() {
  return (
    <ItemDialog
      title="New newsletter"
      description="Saved as a draft: send yourself a test, then send it to every subscriber."
      action={saveNewsletter}
      submitLabel="Save draft"
      trigger={
        <Button size="sm">
          <PlusIcon /> New newsletter
        </Button>
      }
    >
      <NewsletterFields newsletter={null} />
    </ItemDialog>
  );
}

function NewsletterFields({ newsletter }: { newsletter: Newsletter | null }) {
  return (
    <>
      <TextField label="Subject" name="subject" defaultValue={newsletter?.subject} maxLength={150} placeholder="e.g. Our Eid sale starts today" hint="Also the heading of the email." />
      <TextAreaField
        label="Text"
        name="body"
        defaultValue={newsletter?.body}
        rows={8}
        maxLength={10000}
        placeholder={"Up to 30% off jeans until Sunday.\n\nNew colours of our slim fit jeans are in too."}
        hint="Leave an empty line between paragraphs."
      />
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField label="Button text" name="button_label" defaultValue={newsletter?.button_label ?? ""} maxLength={60} placeholder="e.g. Shop the sale" hint="Optional." />
        <TextField label="Button link" name="button_url" defaultValue={newsletter?.button_url ?? ""} maxLength={255} placeholder="e.g. /men/jeans-pants" hint="A page of the shop, or https://…" />
      </div>
    </>
  );
}

/** The newsletters, newest first: drafts can be changed, tested and sent; the others show how far sending got. */
export function NewsletterRows({ newsletters, subscribers }: { newsletters: Newsletter[]; subscribers: number }) {
  return (
    <ul className="grid gap-3">
      {newsletters.map((newsletter) => (
        <li key={newsletter.id} className="rounded-2xl border bg-white p-4 sm:p-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="font-medium">{newsletter.subject}</p>
              <p className="mt-0.5 text-xs text-muted-foreground">
                {newsletter.status === "draft"
                  ? `Draft, saved ${formatDateTime(newsletter.updated_at)}${newsletter.staff ? ` by ${newsletter.staff}` : ""}`
                  : `Sent to ${newsletter.sent} of ${newsletter.recipients}${newsletter.failed > 0 ? ` (${newsletter.failed} failed)` : ""} · started ${formatDateTime(newsletter.queued_at)}${newsletter.finished_at ? ` · finished ${formatDateTime(newsletter.finished_at)}` : ""}`}
              </p>
            </div>
            <Pill tone={newsletter.status === "draft" ? "neutral" : newsletter.status === "sending" ? "orange" : "green"}>
              {newsletter.status === "draft" ? "Draft" : newsletter.status === "sending" ? "Sending" : "Sent"}
            </Pill>
          </div>
          <p className="mt-3 line-clamp-3 text-sm whitespace-pre-line text-muted-foreground">{newsletter.body}</p>
          {newsletter.status === "draft" ? (
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <ItemDialog
                title="Edit the draft"
                action={saveNewsletter}
                trigger={
                  <Button size="sm" variant="outline">
                    <PencilIcon /> Edit
                  </Button>
                }
              >
                <input type="hidden" name="id" value={newsletter.id} />
                <NewsletterFields newsletter={newsletter} />
              </ItemDialog>
              <TestButton id={newsletter.id} />
              <SendButton newsletter={newsletter} subscribers={subscribers} />
              <DeleteButton label="Delete" title="Delete this draft?" description={`“${newsletter.subject}” is deleted. Nothing was sent.`} onConfirm={() => deleteNewsletter(newsletter.id)} />
            </div>
          ) : null}
        </li>
      ))}
    </ul>
  );
}

function TestButton({ id }: { id: number }) {
  const [pending, startTransition] = useTransition();
  return (
    <Button
      size="sm"
      variant="outline"
      disabled={pending}
      onClick={() =>
        startTransition(async () => {
          const result = await sendTestNewsletter(id);
          if (result.status === "success") toast.success(result.message);
          else toast.error(result.message ?? "The test could not be sent.");
        })
      }
    >
      {pending ? <Loader2Icon className="animate-spin" /> : <MailCheckIcon />} Send me a test
    </Button>
  );
}

function SendButton({ newsletter, subscribers }: { newsletter: Newsletter; subscribers: number }) {
  const [open, setOpen] = useState(false);
  const [pending, startTransition] = useTransition();
  return (
    <AlertDialog open={open} onOpenChange={setOpen}>
      <AlertDialogTrigger asChild>
        <Button size="sm">
          <SendIcon /> Send
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Send “{newsletter.subject}”?</AlertDialogTitle>
          <AlertDialogDescription>
            It goes to {subscribers} {subscribers === 1 ? "subscriber" : "subscribers"}, in hourly batches, from the shop&apos;s address. It cannot be changed or stopped once sent; send yourself a test first.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={pending}>Cancel</AlertDialogCancel>
          <Button
            type="button"
            disabled={pending}
            onClick={() =>
              startTransition(async () => {
                const result: FormState = await sendNewsletter(newsletter.id);
                if (result.status === "success") {
                  setOpen(false);
                  toast.success(result.message);
                } else {
                  toast.error(result.message ?? "It could not be sent.");
                }
              })
            }
          >
            {pending ? <Loader2Icon className="animate-spin" /> : <SendIcon />} Send to {subscribers}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

/** How many emails an hour newsletters (and back-in-stock alerts) may use. */
export function PerHourForm({ perHour }: { perHour: number }) {
  return (
    <AdminForm key={perHour} action={saveSettings.bind(null, "newsletter")} className="grid gap-3">
      <TextField
        label="Emails an hour"
        name="per_hour"
        inputMode="numeric"
        defaultValue={String(perHour)}
        fieldClassName="sm:max-w-xs"
        hint="Newsletters and back-in-stock emails go out in batches of at most this many an hour. Keep it well below your hosting's own hourly email limit: order emails count towards it too."
      />
      <div className="flex flex-wrap items-center gap-3">
        <SubmitButton size="sm" variant="outline">
          Save
        </SubmitButton>
        <FormError className="flex-1" />
      </div>
    </AdminForm>
  );
}
