"use client";

import Link from "next/link";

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
}: {
  href: string;
  label: string;
}) {
  return (
    <Link href={href} className="back-link">
      <span aria-hidden="true">←</span> Back to {label}
    </Link>
  );
}