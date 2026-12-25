import React from "react";

/**
 * Reusable ZOID toast.
 *
 * Keeps the existing white-pill look, but long messages wrap inside a
 * sensible width instead of becoming a giant oval. Display time scales
 * with message length so users can finish reading, then it fades out
 * slowly (handled by the `.toast.leaving` CSS transition).
 */
export interface ToastData {
  id: number;
  message: string;
}

const BASE_MS = 2600;
const PER_WORD_MS = 320;
const MAX_MS = 9000;

export function toastDurationMs(message: string): number {
  const words = message.trim().split(/\s+/).filter(Boolean).length;
  return Math.min(MAX_MS, BASE_MS + words * PER_WORD_MS);
}

export const Toast: React.FC<{ toast: ToastData | null; leaving: boolean }> = ({
  toast,
  leaving,
}) => {
  if (!toast) return null;
  return (
    <div
      key={toast.id}
      className={`toast${leaving ? " leaving" : ""}`}
      role="status"
      aria-live="polite"
    >
      {toast.message}
    </div>
  );
};
