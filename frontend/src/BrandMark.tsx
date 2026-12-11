type BrandMarkProps = {
  size?: number;
  className?: string;
  title?: string;
};

/** Telegram-style loupe with AI inside the lens. */
export function BrandMark({
  size = 28,
  className,
  title = "Поисковичок",
}: BrandMarkProps) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 28 28"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label={title}
    >
      <circle cx="11.5" cy="11.5" r="7.25" stroke="currentColor" strokeWidth="1.75" />
      <path
        d="M16.8 16.8 23.2 23.2"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
      />
      <path
        d="M8.15 14.15 10.05 8.85 11.95 14.15M8.85 12.15h2.4M13.55 8.85v5.3"
        stroke="currentColor"
        strokeWidth="1.35"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
