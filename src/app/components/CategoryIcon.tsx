// app/components/CategoryIcon.tsx
// Small line icons for the location categories (they take the text color).

export function CategoryIcon({
  name,
  className = "",
}: {
  name: string;
  className?: string;
}) {
  const common = {
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.8,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    className,
    "aria-hidden": true,
  };

  switch (name) {
    case "landmarks":
      return (
        <svg {...common}>
          <path d="M3 19l6-11 4 7 2.5-3.5L21 19z" />
        </svg>
      );
    case "hospitals":
      return (
        <svg {...common}>
          <rect x="3" y="3" width="18" height="18" rx="4" />
          <path d="M12 8v8M8 12h8" />
        </svg>
      );
    case "education":
      return (
        <svg {...common}>
          <path d="M2 9l10-5 10 5-10 5z" />
          <path d="M6 11.5V16c0 1.5 3 3 6 3s6-1.5 6-3v-4.5" />
        </svg>
      );
    case "shopping":
      return (
        <svg {...common}>
          <path d="M6 8h12l1 12H5z" />
          <path d="M9 8V7a3 3 0 016 0v1" />
        </svg>
      );
    case "entertainment":
      return (
        <svg {...common}>
          <polygon points="12 3 14.8 9 21 9.7 16.4 14 17.7 20.5 12 17.3 6.3 20.5 7.6 14 3 9.7 9.2 9" />
        </svg>
      );
    default:
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="8" />
        </svg>
      );
  }
}