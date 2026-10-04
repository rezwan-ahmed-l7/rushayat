import type { ReactNode } from "react";
import Icon, { type IconName } from "./Icon";
import { BrandMonogram } from "./Brand";

/**
 * Shared loading / empty / error / notice components used
 * across the storefront.
 *
 * Editorial visual treatment:
 *   - BrandMonogram stamp on the loading / empty / error states
 *   - Numbered "chapter" eyebrow, italic display title
 *   - Gold hairline rule for the top of the card
 *   - Generous spacing with serif italic body copy
 */

interface LoadingStateProps {
  label?: string;
  variant?: "block" | "inline";
}

export function LoadingState({
  label = "Loading…",
  variant = "block",
}: LoadingStateProps) {
  if (variant === "inline") {
    return (
      <span
        className="ed-state ed-state-inline"
        role="status"
        aria-live="polite"
      >
        <span className="ed-state-spinner" aria-hidden="true" />
        <span className="ed-state-label">{label}</span>
      </span>
    );
  }
  return (
    <div className="ed-state ed-state-block" role="status" aria-live="polite">
      <span className="ed-state-stamp" aria-hidden="true">
        <BrandMonogram size={64} withShimmer />
      </span>
      <span className="ed-state-rule" aria-hidden="true" />
      <span className="ed-state-spinner ed-state-spinner-large" aria-hidden="true" />
      <p className="ed-state-label">{label}</p>
    </div>
  );
}

interface EmptyStateProps {
  title: string;
  description?: string;
  icon?: IconName;
  action?: ReactNode;
}

export function EmptyState({
  title,
  description,
  icon = "info",
  action,
}: EmptyStateProps) {
  return (
    <div className="ed-state ed-state-block ed-state-empty">
      <span className="ed-state-stamp" aria-hidden="true">
        <BrandMonogram size={72} withShimmer />
      </span>
      <span className="ed-state-rule" aria-hidden="true" />
      {icon ? (
        <span className="ed-state-icon" aria-hidden="true">
          <Icon name={icon} size={24} />
        </span>
      ) : null}
      <h3 className="ed-state-title">{title}</h3>
      {description ? (
        <p className="ed-state-description">{description}</p>
      ) : null}
      {action ? <div className="ed-state-action">{action}</div> : null}
    </div>
  );
}

interface ErrorStateProps {
  title?: string;
  description?: string;
  action?: ReactNode;
}

export function ErrorState({
  title = "Something went wrong",
  description = "Please try again in a moment.",
  action,
}: ErrorStateProps) {
  return (
    <div
      className="ed-state ed-state-block ed-state-error"
      role="alert"
    >
      <span className="ed-state-stamp" aria-hidden="true">
        <BrandMonogram size={72} withShimmer />
      </span>
      <span className="ed-state-rule" aria-hidden="true" />
      <span className="ed-state-icon" aria-hidden="true">
        <Icon name="warning" size={24} />
      </span>
      <h3 className="ed-state-title">{title}</h3>
      <p className="ed-state-description">{description}</p>
      {action ? <div className="ed-state-action">{action}</div> : null}
    </div>
  );
}

interface SkeletonProps {
  width?: number | string;
  height?: number | string;
  rounded?: boolean;
}

export function Skeleton({ width = "100%", height = 12, rounded = false }: SkeletonProps) {
  return (
    <span
      className={"ed-skeleton" + (rounded ? " is-rounded" : "")}
      style={{ width, height }}
      aria-hidden="true"
    />
  );
}

export function ProductCardSkeleton() {
  return (
    <div className="ed-skeleton-card" aria-hidden="true">
      <Skeleton height="100%" rounded />
      <div className="ed-skeleton-card-meta">
        <Skeleton width="70%" height={12} />
        <Skeleton width="40%" height={12} />
      </div>
    </div>
  );
}