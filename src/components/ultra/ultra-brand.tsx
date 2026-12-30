"use client";

import { useBrand } from "@/lib/brand-context";

/**
 * Novaryns Ultra Community brand lockup.
 * Always renders the configured brand logo (default /logo.png) and site name.
 */
export function UltraBrand({
  compact = false,
  dark = true,
  className = "",
}: {
  compact?: boolean;
  dark?: boolean;
  className?: string;
}) {
  const brand = useBrand();
  const label = brand.name || "Novaryns";
  const logoSrc = brand.logo || "/logo.png";

  return (
    <span className={`inline-flex items-center gap-2 shrink-0 ${className}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={logoSrc}
        alt={label}
        className="h-7 w-7 rounded-lg object-contain shrink-0"
      />
      {!compact && (
        <span
          className="u-brand-text text-[15px] font-bold tracking-tight whitespace-nowrap"
          style={{ color: dark ? "#ECEEF2" : "#111827" }}
        >
          {label}
        </span>
      )}
    </span>
  );
}
