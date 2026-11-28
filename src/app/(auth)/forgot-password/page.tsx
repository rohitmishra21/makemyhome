import { PagePlaceholder } from "@/components/shared/page-placeholder";

export default function Page() {
  return (
    <main className="flex flex-1 items-center justify-center p-4">
      <PagePlaceholder
        title="Forgot password"
        description="Enter your email and we will send a reset link. The link works for 1 hour."
      />
    </main>
  );
}
