/** Temporary placeholder used until each module's screens are designed and built. */
export function PagePlaceholder({ title, description }: { title: string; description: string }) {
  return (
    <section className="space-y-2">
      <h1 className="text-2xl font-semibold">{title}</h1>
      <p className="text-muted-foreground max-w-prose">{description}</p>
      <p className="text-muted-foreground text-sm">Placeholder — not built yet.</p>
    </section>
  );
}
