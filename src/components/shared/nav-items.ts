/** V1 navigation structure — PRD §15. Keep it simple and consistent. */
export const NAV_ITEMS = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/expenses", label: "Expenses" },
  { href: "/materials", label: "Materials" },
  { href: "/professionals", label: "People & Professionals" },
  { href: "/progress", label: "Construction Progress" },
  { href: "/daily-updates", label: "Daily Updates" },
  { href: "/timeline", label: "Timeline" },
  { href: "/designs", label: "Design Gallery" },
  { href: "/documents", label: "Photos & Documents" },
  { href: "/settings", label: "Project Settings" },
] as const;
