"use client";

import { useEffect } from "react";

/**
 * A panel that slides over a list (Expenses, Daily Updates) on tablets and laptops, and fills the
 * screen on phones. Escape and the dimmed backdrop call `onClose`; the page behind
 * does not scroll while it is open.
 */
export function SidePanel({
  titleId,
  onClose,
  children,
}: {
  titleId: string;
  onClose: () => void;
  children: React.ReactNode;
}) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-[60] flex justify-end">
      <button
        type="button"
        tabIndex={-1}
        aria-label="Close"
        onClick={onClose}
        className="absolute inset-0 hidden bg-inverse-surface/30 backdrop-blur-[2px] sm:block"
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="relative flex h-dvh w-full flex-col bg-surface-container-lowest shadow-2xl sm:max-w-xl lg:max-w-2xl"
      >
        {children}
      </div>
    </div>
  );
}
