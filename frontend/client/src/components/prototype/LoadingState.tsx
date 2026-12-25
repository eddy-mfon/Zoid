import React from "react";

/**
 * Reusable loading-state system for the whole app.
 *
 * - `Spinner` / `LoadingBlock`: inline or full-area busy indicators.
 * - `SkeletonCard` / `SkeletonGrid`: content-shaped placeholders shown
 *   while posts/stories are being fetched (used when backend fetching
 *   lands in the posts/archives items; ready to drop in).
 * - `LoadingButton` content: pair a button's `disabled` + label change
 *   with `Spinner` inline, e.g. <button disabled>{busy && <Spinner />}…</button>.
 */

export const Spinner: React.FC<{ size?: number }> = ({ size = 16 }) => (
  <span
    className="spinner"
    style={{ width: size, height: size }}
    role="status"
    aria-label="Loading"
  />
);

export const LoadingBlock: React.FC<{ label?: string }> = ({
  label = "Loading…",
}) => (
  <div className="loading-block" role="status" aria-live="polite">
    <Spinner size={26} />
    <p>{label}</p>
  </div>
);

export const SkeletonCard: React.FC = () => (
  <div className="card skeleton-card" aria-hidden="true">
    <div className="sk sk-avatar" />
    <div className="sk sk-line w60" />
    <div className="sk sk-line w90" />
    <div className="sk sk-line w40" />
    <div className="sk sk-media" />
  </div>
);

export const SkeletonGrid: React.FC<{ count?: number }> = ({ count = 6 }) => (
  <div className="grid" aria-busy="true">
    {Array.from({ length: count }).map((_, i) => (
      <SkeletonCard key={i} />
    ))}
  </div>
);

export const SkeletonList: React.FC<{ count?: number }> = ({ count = 4 }) => (
  <div aria-busy="true">
    {Array.from({ length: count }).map((_, i) => (
      <SkeletonCard key={i} />
    ))}
  </div>
);
