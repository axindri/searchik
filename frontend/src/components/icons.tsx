import type { CSSProperties, ReactNode } from "react";

type IconProps = {
  size?: number;
  className?: string;
};

type ColorIconProps = {
  color: string;
  size?: number;
  className?: string;
  glyphSize?: number;
  children: ReactNode;
};

/** Telegram Settings-style colored square with white filled glyph. */
export function ColorIcon({
  color,
  size = 29,
  glyphSize = 18,
  className,
  children,
}: ColorIconProps) {
  const style = {
    "--tg-color-icon-size": `${size}px`,
    "--tg-color-icon-glyph": `${glyphSize}px`,
    backgroundColor: color,
  } as CSSProperties;

  return (
    <span className={["tg-color-icon", className].filter(Boolean).join(" ")} style={style}>
      {children}
    </span>
  );
}

export const tgIconColors = {
  blue: "#007AFF",
  green: "#34C759",
  orange: "#FF9500",
  red: "#FF3B30",
  purple: "#AF52DE",
  teal: "#5AC8FA",
  indigo: "#5856D6",
} as const;

function Glyph({
  size = 18,
  className,
  children,
  viewBox = "0 0 24 24",
}: {
  size?: number;
  className?: string;
  children: ReactNode;
  viewBox?: string;
}) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox={viewBox}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden
    >
      {children}
    </svg>
  );
}

/** Filled chat bubble */
export function IconChatFilled({ size = 18, className }: IconProps) {
  return (
    <Glyph size={size} className={className}>
      <path
        d="M12 3.2c-5.1 0-9.2 3.5-9.2 7.8 0 2.3 1.1 4.4 2.9 5.8-.1.6-.5 1.5-1.5 2.5a.85.85 0 0 0 .7 1.42c2.4-.25 4.05-.95 5.1-1.75.9.2 1.85.3 2.85.3 5.1 0 9.2-3.5 9.2-7.8S17.1 3.2 12 3.2Z"
        fill="currentColor"
      />
    </Glyph>
  );
}

/** Filled plus-in-circle */
export function IconAddFilled({ size = 18, className }: IconProps) {
  return (
    <Glyph size={size} className={className}>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M12 2.25a9.75 9.75 0 1 0 0 19.5 9.75 9.75 0 0 0 0-19.5ZM12.9 8a.9.9 0 1 0-1.8 0v3.1H8a.9.9 0 1 0 0 1.8h3.1V16a.9.9 0 1 0 1.8 0v-3.1H16a.9.9 0 1 0 0-1.8h-3.1V8Z"
        fill="currentColor"
      />
    </Glyph>
  );
}

export function IconEditFilled({ size = 18, className }: IconProps) {
  return (
    <Glyph size={size} className={className}>
      <path
        d="M15.9 3.6c.45-.45 1.18-.45 1.63 0l2.87 2.87c.45.45.45 1.18 0 1.63L9.3 19.2a2 2 0 0 1-.9.5l-4.15 1.05a.75.75 0 0 1-.9-.9L4.4 15.7a2 2 0 0 1 .5-.9L15.9 3.6Zm1.06 1.5-1.2 1.2 2.34 2.34 1.2-1.2-2.34-2.34ZM7.2 15.5l7.5-7.5 2.34 2.34-7.5 7.5-.9.23.23-.9.33-1.67Z"
        fill="currentColor"
      />
    </Glyph>
  );
}

export function IconSearch({ size = 20, className }: IconProps) {
  return (
    <Glyph size={size} className={className}>
      <path
        d="M10.75 3.5a7.25 7.25 0 0 1 5.72 11.7l3.66 3.67a.75.75 0 1 1-1.06 1.06l-3.67-3.66A7.25 7.25 0 1 1 10.75 3.5Zm0 1.5a5.75 5.75 0 1 0 0 11.5 5.75 5.75 0 0 0 0-11.5Z"
        fill="currentColor"
      />
    </Glyph>
  );
}

export function IconSearchFilled({ size = 18, className }: IconProps) {
  return (
    <Glyph size={size} className={className}>
      <path
        d="M10.5 3a7.5 7.5 0 1 0 4.55 13.46l3.5 3.5a1 1 0 0 0 1.41-1.41l-3.5-3.5A7.5 7.5 0 0 0 10.5 3Zm0 2a5.5 5.5 0 1 1 0 11 5.5 5.5 0 0 1 0-11Z"
        fill="currentColor"
      />
      <circle cx="10.5" cy="10.5" r="3.75" fill="currentColor" />
    </Glyph>
  );
}

export function IconRefresh({ size = 22, className }: IconProps) {
  return (
    <Glyph size={size} className={className}>
      <path
        d="M12 4.25a7.75 7.75 0 0 1 7.4 5.35.75.75 0 1 1-1.43.46A6.25 6.25 0 1 0 12.9 18.4l.8-1.15a.75.75 0 0 1 1.24.84l-1.75 2.5a.75.75 0 0 1-1.1.14l-2.35-2.05a.75.75 0 1 1 .99-1.13l.84.73A7.75 7.75 0 0 1 12 4.25Zm-6.1 2.4a.75.75 0 0 1 .1 1.06l-.74.84A6.25 6.25 0 0 1 12 5.75c.2 0 .4.01.6.02a.75.75 0 1 1-.1 1.5A4.76 4.76 0 0 0 7.4 9.3l.74-.84a.75.75 0 0 1 1.06-.1.75.75 0 0 1 .1 1.06L7.05 12.7a.75.75 0 0 1-1.16-.08L4.05 9.85a.75.75 0 0 1 1.16-.95l.7.75Z"
        fill="currentColor"
      />
    </Glyph>
  );
}

export function IconSend({ size = 22, className }: IconProps) {
  return (
    <Glyph size={size} className={className}>
      <path
        d="M3.4 10.55 19.8 3.7a.95.95 0 0 1 1.3 1.15L14.4 20.7a1 1 0 0 1-1.82.05l-2.6-5.9-5.9-2.6a1 1 0 0 1-.06-1.82l-.62.12Zm3.55.7 4.05 1.78c.28.12.5.34.62.62l1.78 4.05 5.05-12.9-11.5 6.45Z"
        fill="currentColor"
      />
    </Glyph>
  );
}

export function IconTrash({ size = 22, className }: IconProps) {
  return (
    <Glyph size={size} className={className}>
      <path
        d="M9.5 3.5h5l.55 1.1H19a1 1 0 1 1 0 2h-.65l-.85 10.7A2.6 2.6 0 0 1 14.9 20.5H9.1a2.6 2.6 0 0 1-2.6-2.2L5.65 6.6H5a1 1 0 0 1 0-2h3.95L9.5 3.5Zm1 1.6.25-.5h2.5l.25.5h-3Zm-2.7 2.5.8 10.35c.05.5.47.85.95.85h5.8c.48 0 .9-.35.95-.85l.8-10.35H7.8Zm2.45 2a.75.75 0 0 1 .75.75v5.2a.75.75 0 1 1-1.5 0v-5.2a.75.75 0 0 1 .75-.75Zm3.5 0a.75.75 0 0 1 .75.75v5.2a.75.75 0 1 1-1.5 0v-5.2a.75.75 0 0 1 .75-.75Z"
        fill="currentColor"
      />
    </Glyph>
  );
}

export function IconBell({ size = 22, className }: IconProps) {
  return (
    <Glyph size={size} className={className}>
      <path
        d="M12 3.25a5.75 5.75 0 0 1 5.75 5.75v1.72c0 .7.2 1.39.57 1.98l1.1 1.75a1.75 1.75 0 0 1-1.5 2.68H5.08a1.75 1.75 0 0 1-1.5-2.68l1.1-1.75c.37-.59.57-1.28.57-1.98V9A5.75 5.75 0 0 1 12 3.25Zm0 15.5a1.9 1.9 0 0 0 1.9-1.75h-3.8A1.9 1.9 0 0 0 12 18.75Z"
        fill="currentColor"
      />
    </Glyph>
  );
}

export function IconTopicsEmpty({ size = 56, className }: IconProps) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 56 56"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden
    >
      <rect x="8" y="12" width="40" height="32" rx="8" fill="currentColor" opacity="0.12" />
      <path
        d="M18 24h20M18 32h12"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
        opacity="0.45"
      />
      <circle cx="40" cy="38" r="10" fill={tgIconColors.blue} />
      <path
        d="M40 33.5v5.2l3 1.7"
        stroke="#fff"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function IconEditColor({ className }: { className?: string }) {
  return (
    <ColorIcon color={tgIconColors.blue} className={className}>
      <IconEditFilled />
    </ColorIcon>
  );
}

export function IconSearchColor({ className }: { className?: string }) {
  return (
    <ColorIcon color={tgIconColors.indigo} className={className}>
      <IconSearchFilled />
    </ColorIcon>
  );
}

export function IconChatColor({ className }: { className?: string }) {
  return (
    <ColorIcon color={tgIconColors.green} className={className}>
      <IconChatFilled />
    </ColorIcon>
  );
}

export function IconBellColor({ className }: { className?: string }) {
  return (
    <ColorIcon color={tgIconColors.orange} className={className}>
      <IconBell size={18} />
    </ColorIcon>
  );
}

export function IconRefreshColor({ className }: { className?: string }) {
  return (
    <ColorIcon color={tgIconColors.teal} className={className}>
      <IconRefresh size={18} />
    </ColorIcon>
  );
}

export function IconSendColor({ className }: { className?: string }) {
  return (
    <ColorIcon color={tgIconColors.blue} className={className}>
      <IconSend size={18} />
    </ColorIcon>
  );
}

export function IconTrashColor({ className }: { className?: string }) {
  return (
    <ColorIcon color={tgIconColors.red} className={className}>
      <IconTrash size={18} />
    </ColorIcon>
  );
}

export function IconAddColor({ className }: { className?: string }) {
  return (
    <ColorIcon color={tgIconColors.green} className={className}>
      <IconAddFilled />
    </ColorIcon>
  );
}
