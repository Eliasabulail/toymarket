import { styles } from "./Mascot.styles";

export function Mascot({ className = styles.defaultClassName }: { className?: string }) {
  return (
    <svg viewBox="0 0 120 120" className={className} aria-hidden="true">
      <ellipse cx="60" cy="68" rx="38" ry="36" fill="#fff" />
      <circle cx="34" cy="40" r="13" fill="#fff" />
      <circle cx="86" cy="40" r="13" fill="#fff" />
      <circle cx="34" cy="40" r="6.5" fill="#ffd9e3" />
      <circle cx="86" cy="40" r="6.5" fill="#ffd9e3" />
      <circle cx="48" cy="64" r="3.6" fill="#5b4a52" />
      <circle cx="72" cy="64" r="3.6" fill="#5b4a52" />
      <ellipse cx="60" cy="74" rx="5" ry="3.8" fill="#e88ca0" />
      <path
        d="M60 78 q0 5-6 5 M60 78 q0 5 6 5"
        stroke="#5b4a52"
        strokeWidth="2.2"
        fill="none"
        strokeLinecap="round"
      />
      <circle cx="40" cy="74" r="5.5" fill="#ffc9d6" />
      <circle cx="80" cy="74" r="5.5" fill="#ffc9d6" />
      <path d="M44 34 q16-14 32 0 l-4 10 q-12-7-24 0z" fill="#b8e3c8" />
    </svg>
  );
}
