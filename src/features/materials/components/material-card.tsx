import { createElement } from "react";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { formatINR } from "@/lib/money";
import { formatQuantity } from "@/features/expenses/lib/expense-icon";
import {
  averageRatePaise,
  materialHistoryHref,
  materialIcon,
} from "@/features/materials/lib/materials";
import type { MaterialOverviewItem } from "@/features/materials/types";

/** Singular unit for "per Bag" ("Bags" → "Bag", "Pieces" → "Piece"); KG, Sq Ft stay as they are. */
export function perUnitLabel(unit: string): string {
  if (/[^s]s$/i.test(unit)) return unit.slice(0, -1);
  return unit;
}

/** One material: total quantity, total spent and purchases. Opens its purchase history. */
export function MaterialCard({ material }: { material: MaterialOverviewItem }) {
  const purchases = `${material.purchaseCount} ${material.purchaseCount === 1 ? "purchase" : "purchases"}`;

  return (
    <li>
      <Link
        href={materialHistoryHref(material.name)}
        className="group flex items-center gap-3 rounded-[1.5rem] bg-surface-container-low p-4 transition-colors hover:bg-surface-container sm:gap-4 sm:p-5"
      >
        <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-secondary-fixed text-on-secondary-fixed sm:size-12">
          {createElement(materialIcon(material.name), { className: "size-5", "aria-hidden": true })}
        </span>

        <div className="min-w-0 flex-1">
          <h3 className="truncate font-headline text-headline-sm text-primary">{material.name}</h3>
          <p className="mt-0.5 text-body-sm text-on-surface-variant">
            Avg {formatINR(averageRatePaise(material))} per {perUnitLabel(material.unit)}
          </p>
          <p className="mt-1 text-xs font-medium tracking-wide text-on-surface-variant uppercase">
            {purchases}
          </p>
        </div>

        <dl className="shrink-0 text-right">
          <dt className="sr-only">Total spent</dt>
          <dd className="font-headline text-[20px] leading-tight text-primary sm:text-headline-sm">
            {formatINR(material.totalAmountPaise)}
          </dd>
          <dt className="sr-only">Total quantity</dt>
          <dd className="mt-1 text-body-sm font-medium text-on-surface">
            {formatQuantity(material.totalQuantity)} {material.unit}
          </dd>
        </dl>

        <ChevronRight
          className="hidden size-5 shrink-0 text-outline transition-transform group-hover:translate-x-0.5 sm:block"
          aria-hidden="true"
        />
      </Link>
    </li>
  );
}
