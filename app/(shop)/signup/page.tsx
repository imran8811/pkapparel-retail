import { AuthShell } from "@/components/account/auth-shell";
import { SignupForm } from "@/components/account/auth-forms";
import { privatePageMetadata } from "@/lib/seo";

export const metadata = privatePageMetadata("Create an account", "/signup");

export default function SignupPage() {
  return (
    <AuthShell title="Create an account" intro="Save your addresses for quicker checkout. We send a link to confirm your email address.">
      <SignupForm />
    </AuthShell>
  );
}
