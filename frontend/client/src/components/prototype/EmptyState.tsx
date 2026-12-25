import React from "react";
import { Icon, type IconName } from "./Icon";

/**
 * Reusable empty state for any list/screen with no content yet.
 * Matches the existing `.empty` look (centered icon, serif heading,
 * muted copy) and optionally offers one action button.
 */
export const EmptyState: React.FC<{
  icon: IconName;
  title: string;
  message?: string;
  actionLabel?: string;
  onAction?: () => void;
  /** Compact variant for inline/filtered contexts. */
  compact?: boolean;
}> = ({ icon, title, message, actionLabel, onAction, compact }) => (
  <div className={`empty empty-state${compact ? " compact" : ""}`}>
    <Icon name={icon} />
    <h2>{title}</h2>
    {message && <p>{message}</p>}
    {actionLabel && onAction && (
      <button type="button" className="btn" onClick={onAction}>
        {actionLabel}
      </button>
    )}
  </div>
);
