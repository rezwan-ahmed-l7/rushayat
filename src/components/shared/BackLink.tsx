"use client";

import Link from "next/link";
import Icon from "./Icon";

/**
 * Contextual back link used on every secondary / detail page.
 *
 * Per the project's navigation rule, secondary pages MUST
 * provide an obvious text link back to the previous relevant
 * context (not just browser back).
 */
export default function BackLink({
  href,
  label,
  children,
}: {
  href: string;
  label: string;
  children?: React.ReactNode;
}) {
  return (
    <Link href={href} className="back-link">
      <Icon name="arrow" size={12} style={{ transform: "rotate(180deg)" }} />
      {children ?? `Back to ${label}`}
    </Link>
  );
}