type BrandMarkProps = {
  size?: number;
  className?: string;
  title?: string;
};

/** Loupe with "AI" above the handle — app brand mark. */
export function BrandMark({
  size = 32,
  className,
  title = "Поисковичок",
}: BrandMarkProps) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label={title}
    >
      <circle
        cx="26"
        cy="25"
        r="16"
        stroke="currentColor"
        strokeWidth="5"
      />
      <path
        d="M38.5 38.5 53 55"
        stroke="currentColor"
        strokeWidth="5.5"
        strokeLinecap="round"
      />
      <text
        x="48"
        y="37"
        fill="currentColor"
        fontFamily="system-ui, -apple-system, BlinkMacSystemFont, Roboto, Helvetica Neue, sans-serif"
        fontSize="12.5"
        fontWeight="700"
        letterSpacing="-0.04em"
        textAnchor="middle"
      >
        AI
      </text>
    </svg>
  );
}
