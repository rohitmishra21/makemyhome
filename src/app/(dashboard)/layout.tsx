import Link from "next/link";
import { NAV_ITEMS } from "@/components/shared/nav-items";

// Minimal shell so every module route is reachable. Real layout comes in the design phase.
export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex flex-1 flex-col md:flex-row">
      <nav className="border-b md:w-60 md:border-b-0 md:border-r">
        <ul className="flex flex-wrap gap-1 p-3 md:flex-col md:flex-nowrap">
          {NAV_ITEMS.map((item) => (
            <li key={item.href}>
              <Link
                href={item.href}
                className="hover:bg-muted block whitespace-nowrap rounded-md px-3 py-2 text-sm"
              >
                {item.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
      <main className="flex-1 p-4 md:p-8">{children}</main>
    </div>
  );
}
