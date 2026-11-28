/**
 * Materials section layout. `modal` is the @modal parallel-route slot: opened from
 * Materials or a material's history, /materials/new shows as a panel over the page;
 * opened directly it renders as a full page.
 */
export default function MaterialsLayout({
  children,
  modal,
}: {
  children: React.ReactNode;
  modal: React.ReactNode;
}) {
  return (
    <>
      {children}
      {modal}
    </>
  );
}
