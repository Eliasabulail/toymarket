import { styles } from "./BottomNavIcon.styles";
import type { BottomNavIconName } from "./BottomNavIcon.types";

const iconProps = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2.3,
  strokeLinecap: "round",
  strokeLinejoin: "round",
  viewBox: "0 0 24 24",
  className: styles.icon,
  "aria-hidden": true,
} as const;

export function BottomNavIcon({ name }: { name: BottomNavIconName }) {
  if (name === "home")
    return (
      <svg {...iconProps}>
        <path d="M4 11l8-7 8 7v9a1 1 0 0 1-1 1h-5v-6h-4v6H5a1 1 0 0 1-1-1z" />
      </svg>
    );
  if (name === "categories")
    return (
      <svg {...iconProps}>
        <rect x="4" y="4" width="7" height="7" rx="2" />
        <rect x="13" y="4" width="7" height="7" rx="2" />
        <rect x="4" y="13" width="7" height="7" rx="2" />
        <rect x="13" y="13" width="7" height="7" rx="2" />
      </svg>
    );
  if (name === "cart")
    return (
      <svg {...iconProps}>
        <circle cx="9" cy="20" r="1.6" />
        <circle cx="17" cy="20" r="1.6" />
        <path d="M3 3h2l2.6 12.4a1 1 0 0 0 1 .6h8.9a1 1 0 0 0 1-.8L20 7H6" />
      </svg>
    );
  return (
    <svg {...iconProps} strokeWidth={2.1}>
      <circle cx="12" cy="8" r="3.6" />
      <path d="M5 20c1.4-3.2 4-4.8 7-4.8s5.6 1.6 7 4.8" />
    </svg>
  );
}
