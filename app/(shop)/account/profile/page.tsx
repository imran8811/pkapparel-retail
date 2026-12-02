import { PasswordForm, ProfileForm } from "@/components/account/profile-forms";
import { requireCustomer } from "@/lib/account/session";
import { privatePageMetadata } from "@/lib/seo";

export const metadata = privatePageMetadata("Your details", "/account/profile");

export default async function ProfilePage() {
  const customer = await requireCustomer();

  return (
    <div className="grid max-w-2xl gap-6">
      <h1 className="text-3xl font-bold tracking-tight">Profile</h1>
      <ProfileForm key={`${customer.name}|${customer.email}`} customer={customer} />
      <PasswordForm />
    </div>
  );
}
