// Auth pages own their full-screen layout (the sign-in page is a split screen).
export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return <div className="flex flex-1 flex-col">{children}</div>;
}
