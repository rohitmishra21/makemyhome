/**
 * Expenses section layout. `modal` is the @modal parallel-route slot: when you open
 * "Add Expense" from the list, /expenses/new is intercepted and shown as a panel over
 * the list; opened directly, /expenses/new renders as a full page.
 */
export default function ExpensesLayout({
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
