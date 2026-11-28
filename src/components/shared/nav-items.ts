import {
  CalendarDays,
  ChartGantt,
  DraftingCompass,
  FolderOpen,
  HardHat,
  Images,
  LayoutDashboard,
  Package,
  SlidersHorizontal,
  Wallet,
  type LucideIcon,
} from "lucide-react";

export type NavItem = {
  href: string;
  label: string;
  icon: LucideIcon;
  /** Label in the phone bottom bar (only for the four main items). */
  shortLabel?: string;
};

/** V1 navigation structure — PRD §15. Keep it simple and consistent. */
export const NAV_ITEMS: readonly NavItem[] = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard, shortLabel: "Home" },
  { href: "/expenses", label: "Expenses", icon: Wallet, shortLabel: "Expenses" },
  { href: "/materials", label: "Materials", icon: Package },
  { href: "/professionals", label: "People & Professionals", icon: HardHat },
  { href: "/progress", label: "Construction Progress", icon: DraftingCompass, shortLabel: "Progress" },
  { href: "/daily-updates", label: "Daily Updates", icon: CalendarDays, shortLabel: "Updates" },
  { href: "/timeline", label: "Timeline", icon: ChartGantt },
  { href: "/designs", label: "Design Gallery", icon: Images },
  { href: "/documents", label: "Photos & Documents", icon: FolderOpen },
  { href: "/settings", label: "Project Settings", icon: SlidersHorizontal },
];

/** Phone bottom bar: four main sections, everything else under "More". */
export const BOTTOM_NAV_ITEMS = NAV_ITEMS.filter((item) => item.shortLabel);
export const MORE_NAV_ITEMS = NAV_ITEMS.filter((item) => !item.shortLabel);

/** True for the item's own page and anything below it (e.g. /expenses/123). */
export function isActivePath(pathname: string, href: string): boolean {
  return pathname === href || pathname.startsWith(`${href}/`);
}
