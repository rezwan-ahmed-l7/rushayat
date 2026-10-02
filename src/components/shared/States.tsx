import type { ReactNode } from "react";
import Icon, { type IconName } from "./Icon";

/**
 * Shared loading / empty / error / notice components used
 * across the storefront.
 *
 * These keep the look-and-feel of the design system (warm
 * cream / brown tones) consistent across pages without
 * duplicating the markup in every screen.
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
        className="state-inline"
        role="status"
        aria-live="polite"
      >
        <span className="state-spinner" aria-hidden="true" />
        {label}
      </span>
    );
  }
  return (
    <div className="state-block" role="status" aria-live="polite">
      <span className="state-spinner state-spinner-large" />
      <p>{label}</p>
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
    <div className="state-block state-empty-block">
      {icon ? (
        <span className="state-icon" aria-hidden="true">
          <Icon name={icon} size={28} />
        </span>
      ) : null}
      <h3>{title}</h3>
      {description ? <p>{description}</p> : null}
      {action ? <div className="state-action">{action}</div> : null}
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
    <div className="state-block state-error-block" role="alert">
      <span className="state-icon" aria-hidden="true">
        <Icon name="warning" size={28} />
      </span>
      <h3>{title}</h3>
      <p>{description}</p>
      {action ? <div className="state-action">{action}</div> : null}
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
      className={rounded ? "skeleton skeleton-rounded" : "skeleton"}
      style={{ width, height }}
      aria-hidden="true"
    />
  );
}

export function ProductCardSkeleton() {
  return (
    <div className="product-card-skeleton" aria-hidden="true">
      <Skeleton height="100%" rounded />
      <div className="product-card-skeleton-meta">
        <Skeleton width="70%" height={12} />
        <Skeleton width="40%" height={12} />
      </div>
    </div>
  );
}