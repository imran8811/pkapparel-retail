import { AuthShell } from "@/components/account/auth-shell";
import { LoginForm } from "@/components/account/auth-forms";
import { privatePageMetadata } from "@/lib/seo";

export const metadata = privatePageMetadata("Log in", "/login");

export default function LoginPage() {
  return (
    <AuthShell title="Log in" intro="See your details and saved addresses.">
      <LoginForm />
    </AuthShell>
  );
}
