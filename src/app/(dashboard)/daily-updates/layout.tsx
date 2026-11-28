/**
 * Daily Updates section layout. `modal` is the @modal parallel-route slot: opened from the
 * list, /daily-updates/new and /daily-updates/[id]/edit show as a panel over the list;
 * opened directly they render as full pages.
 */
export default function DailyUpdatesLayout({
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
