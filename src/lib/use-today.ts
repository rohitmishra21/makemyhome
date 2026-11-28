"use client";

import { useSyncExternalStore } from "react";
import { todayInIndia } from "@/lib/dates";

const noopSubscribe = () => () => {};

/**
 * Today's date in India (YYYY-MM-DD), read in the browser only.
 * Returns null during server rendering, where reading the clock would make the
 * prerendered page depend on build time (Cache Components disallows it).
 */
export function useToday(): string | null {
  return useSyncExternalStore(noopSubscribe, todayInIndia, () => null);
}
