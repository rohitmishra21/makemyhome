/** Money is stored as whole paise (₹1 = 100 paise) and shown with Indian grouping (₹1,00,000). */

const inr = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
});

/** 10000000 → "₹1,00,000" */
export function formatINR(paise: number): string {
  return inr.format(paise / 100);
}

/** 4500.5 → 450050. Rounds to the nearest paisa. */
export function rupeesToPaise(rupees: number): number {
  return Math.round(rupees * 100);
}

/** 450050 → 4500.5 */
export function paiseToRupees(paise: number): number {
  return paise / 100;
}
