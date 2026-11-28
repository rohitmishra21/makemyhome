/** Temporary placeholder used until each module's screens are designed and built. */
export function PagePlaceholder({ title, description }: { title: string; description: string }) {
  return (
    <section className="mx-auto w-full max-w-7xl space-y-2 px-5 py-6 md:px-10 lg:px-8 lg:py-8">
      <h1 className="font-headline text-headline-md text-primary">{title}</h1>
      <p className="max-w-prose text-on-surface-variant">{description}</p>
      <p className="text-body-sm text-outline">Placeholder — not built yet.</p>
    </section>
  );
}
