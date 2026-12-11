type BrandMarkProps = {
  size?: number;
  className?: string;
  title?: string;
};

/** App brand mark — same artwork as the favicon. */
export function BrandMark({
  size = 28,
  className,
  title = "Поисковичок",
}: BrandMarkProps) {
  return (
    <img
      className={className}
      src="/app-icon.png"
      width={size}
      height={size}
      alt={title}
      draggable={false}
    />
  );
}
