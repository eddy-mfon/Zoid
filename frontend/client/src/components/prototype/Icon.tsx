import React from "react";

export type IconName =
  | "communities"
  | "archives"
  | "events"
  | "profile"
  | "more"
  | "heart"
  | "cm"
  | "sh"
  | "search"
  | "back"
  | "plus"
  | "smile"
  | "image"
  | "link"
  | "edit"
  | "settings"
  | "about"
  | "out"
  | "upload"
  | "trash"
  | "bell"
  | "mail"
  | "moon";

export const Icon: React.FC<{ name: IconName }> = ({ name }) => {
  switch (name) {
    case "communities":
      return (
        <svg viewBox="0 0 24 24">
          <path d="M5 4h14a2 2 0 012 2v9a2 2 0 01-2 2h-8l-5 4v-4H5a2 2 0 01-2-2V6a2 2 0 012-2z" />
          <path d="M8 10.5h.01M12 10.5h.01M16 10.5h.01" />
        </svg>
      );
    case "archives":
      return (
        <svg viewBox="0 0 24 24">
          <path d="M5 4.5A1.5 1.5 0 016.5 3H19v15H6.5A1.5 1.5 0 005 19.5z" />
          <path d="M5 19.5A1.5 1.5 0 006.5 21H19v-3M14 3v6l-2-1.4L10 9V3" />
        </svg>
      );
    case "events":
      return (
        <svg viewBox="0 0 24 24">
          <path d="M4 8a2 2 0 002-2h12a2 2 0 002 2v2a2 2 0 000 4v2a2 2 0 00-2 2H6a2 2 0 00-2-2v-2a2 2 0 000-4z" />
          <path d="M14 6.5v11" strokeDasharray="2 2" />
        </svg>
      );
    case "profile":
      return (
        <svg viewBox="0 0 24 24">
          <circle cx="12" cy="12" r="9" />
          <circle cx="12" cy="10" r="3" />
          <path d="M6.2 18.2c1.4-2.2 3.2-3.2 5.8-3.2s4.4 1 5.8 3.2" />
        </svg>
      );
    case "more":
      return (
        <svg viewBox="0 0 24 24">
          <circle cx="12" cy="12" r="9" />
          <path d="M8 12h.01M12 12h.01M16 12h.01" />
        </svg>
      );
    case "heart":
      return (
        <svg viewBox="0 0 24 24">
          <path d="M12 20s-8-5-8-11a4.5 4.5 0 018-2.5A4.5 4.5 0 0120 9c0 6-8 11-8 11z" />
        </svg>
      );
    case "cm":
      return (
        <svg viewBox="0 0 24 24">
          <path d="M5 5h14v11H9l-4 3z" />
        </svg>
      );
    case "sh":
      return (
        <svg viewBox="0 0 24 24">
          <path d="M12 15V4M8 8l4-4 4 4M5 13v6h14v-6" />
        </svg>
      );
    case "search":
      return (
        <svg viewBox="0 0 24 24">
          <circle cx="11" cy="11" r="7" />
          <path d="M20 20l-4-4" />
        </svg>
      );
    case "back":
      return (
        <svg viewBox="0 0 24 24">
          <path d="M19 12H5M11 6l-6 6 6 6" />
        </svg>
      );
    case "plus":
      return (
        <svg viewBox="0 0 24 24">
          <path d="M12 5v14M5 12h14" />
        </svg>
      );
    case "smile":
      return (
        <svg viewBox="0 0 24 24">
          <circle cx="12" cy="12" r="9" />
          <path d="M8.5 14c1 1.5 2.2 2.2 3.5 2.2s2.5-.7 3.5-2.2M9 9.5h.01M15 9.5h.01" />
        </svg>
      );
    case "image":
      return (
        <svg viewBox="0 0 24 24">
          <rect x="3.5" y="4.5" width="17" height="15" rx="3" />
          <circle cx="9" cy="10" r="1.6" />
          <path d="M4 17l5-4.5 4 3.5 3-2.5 4 3.5" />
        </svg>
      );
    case "link":
      return (
        <svg viewBox="0 0 24 24">
          <path d="M10 14a4 4 0 005.7 0l3-3a4 4 0 00-5.7-5.7l-1 1M14 10a4 4 0 00-5.7 0l-3 3A4 4 0 0011 18.7l1-1" />
        </svg>
      );
    case "edit":
      return (
        <svg viewBox="0 0 24 24">
          <path d="M4 20h4L19 9l-4-4L4 16z" />
        </svg>
      );
    case "settings":
      return (
        <svg viewBox="0 0 24 24">
          <circle cx="12" cy="12" r="3" />
          <path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M5.6 18.4l2.1-2.1M16.3 7.7l2.1-2.1" />
        </svg>
      );
    case "about":
      return (
        <svg viewBox="0 0 24 24">
          <circle cx="12" cy="12" r="9" />
          <path d="M12 11v6M12 7.5h.01" />
        </svg>
      );
    case "out":
      return (
        <svg viewBox="0 0 24 24">
          <path d="M10 4H5v16h5M15 8l4 4-4 4M19 12H9" />
        </svg>
      );
    case "upload":
      return (
        <svg viewBox="0 0 24 24">
          <path d="M12 16V4M7.5 8.5L12 4l4.5 4.5M4 15v3a2 2 0 002 2h12a2 2 0 002-2v-3" />
        </svg>
      );
    case "trash":
      return (
        <svg viewBox="0 0 24 24">
          <path d="M4 7h16M10 7V5a1 1 0 011-1h2a1 1 0 011 1v2M6 7l1 13a1 1 0 001 1h8a1 1 0 001-1l1-13M10 11v6M14 11v6" />
        </svg>
      );
    case "bell":
      return (
        <svg viewBox="0 0 24 24">
          <path d="M6 17v-6a6 6 0 0112 0v6l1.5 2h-15zM10 21h4" />
        </svg>
      );
    case "mail":
      return (
        <svg viewBox="0 0 24 24">
          <rect x="3.5" y="5.5" width="17" height="13" rx="2.5" />
          <path d="M4 8l8 5.5L20 8" />
        </svg>
      );
    case "moon":
      return (
        <svg viewBox="0 0 24 24">
          <path d="M20 14.5A8 8 0 019.5 4a8 8 0 1010.5 10.5z" />
        </svg>
      );
  }
};
