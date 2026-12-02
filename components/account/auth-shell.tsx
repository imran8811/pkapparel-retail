import { Container } from "@/components/layout/container";
import { panelClass } from "@/components/forms/styles";
import { cn } from "@/lib/utils";

/** Layout of the login, signup and password pages: a title and the form on a card. */
export function AuthShell({ title, intro, children }: { title: string; intro?: React.ReactNode; children: React.ReactNode }) {
  return (
    <section className="bg-cotton-100/60 py-12 sm:py-16">
      <Container className="max-w-xl">
        <h1 className="text-3xl font-bold tracking-[-0.02em] sm:text-4xl">{title}</h1>
        {intro ? <div className="mt-3 text-muted-foreground">{intro}</div> : null}
        <div className={cn(panelClass, "mt-8")}>{children}</div>
      </Container>
    </section>
  );
}
