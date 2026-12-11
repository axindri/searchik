type IconProps = {
  size?: number;
  className?: string;
};

export function IconSearch({ size = 20, className }: IconProps) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden
    >
      <path
        d="M10.75 3.5a7.25 7.25 0 0 1 5.72 11.7l3.66 3.67a.75.75 0 1 1-1.06 1.06l-3.67-3.66A7.25 7.25 0 1 1 10.75 3.5Zm0 1.5a5.75 5.75 0 1 0 0 11.5 5.75 5.75 0 0 0 0-11.5Z"
        fill="currentColor"
      />
    </svg>
  );
}

export function IconRefresh({ size = 22, className }: IconProps) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden
    >
      <path
        d="M7.5 4.25a.75.75 0 0 1 .75.75v1.1h7.35a4.9 4.9 0 0 1 4.9 4.9v1.35a.75.75 0 0 1-1.5 0V11a3.4 3.4 0 0 0-3.4-3.4H8.25v1.15a.75.75 0 0 1-1.2.6L4.3 7.6a.75.75 0 0 1 0-1.2l2.75-1.75a.75.75 0 0 1 .45-.15Zm9 15.5a.75.75 0 0 1-.75-.75v-1.1H8.4a4.9 4.9 0 0 1-4.9-4.9V11.65a.75.75 0 0 1 1.5 0V13a3.4 3.4 0 0 0 3.4 3.4h7.35v-1.15a.75.75 0 0 1 1.2-.6l2.75 1.75a.75.75 0 0 1 0 1.2l-2.75 1.75a.75.75 0 0 1-.45.15Z"
        fill="currentColor"
      />
    </svg>
  );
}

export function IconSend({ size = 22, className }: IconProps) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden
    >
      <path
        d="M4.2 11.15 19.4 4.4a.9.9 0 0 1 1.25 1.1L14.2 20.4a.95.95 0 0 1-1.74.05l-2.5-5.7-5.7-2.5a.95.95 0 0 1-.06-1.75l.01-.35Zm3.4.55 3.85 1.69c.2.09.36.25.45.45l1.7 3.88 4.55-11.7-10.55 5.68Z"
        fill="currentColor"
      />
    </svg>
  );
}

export function IconTrash({ size = 22, className }: IconProps) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden
    >
      <path
        d="M9.5 4h5l.7 1.4H19a1 1 0 1 1 0 2h-.7l-.9 11.1A2.5 2.5 0 0 1 14.91 21H9.09a2.5 2.5 0 0 1-2.49-2.5L5.7 7.4H5a1 1 0 0 1 0-2h3.8L9.5 4Zm1.15 1.4.35-.7h2l.35.7h-2.7ZM7.71 7.4l.88 10.85c.04.5.46.85.95.85h5.82c.49 0 .91-.35.95-.85L16.29 7.4H7.71Zm2.54 2.1a.75.75 0 0 1 .75.75v5.5a.75.75 0 1 1-1.5 0v-5.5a.75.75 0 0 1 .75-.75Zm3.5 0a.75.75 0 0 1 .75.75v5.5a.75.75 0 1 1-1.5 0v-5.5a.75.75 0 0 1 .75-.75Z"
        fill="currentColor"
      />
    </svg>
  );
}

export function IconBell({ size = 22, className }: IconProps) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden
    >
      <path
        d="M12 3.25a5.75 5.75 0 0 1 5.75 5.75v1.72c0 .7.2 1.39.57 1.98l1.1 1.75a1.75 1.75 0 0 1-1.5 2.68H5.08a1.75 1.75 0 0 1-1.5-2.68l1.1-1.75c.37-.59.57-1.28.57-1.98V9A5.75 5.75 0 0 1 12 3.25Zm0 1.5A4.25 4.25 0 0 0 7.75 9v1.72c0 .98-.28 1.94-.8 2.77l-1.1 1.76a.25.25 0 0 0 .21.38h11.88a.25.25 0 0 0 .21-.38l-1.1-1.76a5.25 5.25 0 0 1-.8-2.77V9A4.25 4.25 0 0 0 12 4.75ZM10.1 18.5a1.9 1.9 0 0 0 3.8 0h-3.8Z"
        fill="currentColor"
      />
    </svg>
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
      <rect
        x="8"
        y="12"
        width="40"
        height="32"
        rx="8"
        stroke="currentColor"
        strokeWidth="2.5"
        opacity="0.35"
      />
      <path
        d="M18 24h20M18 32h12"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
        opacity="0.55"
      />
      <circle cx="40" cy="38" r="10" fill="var(--tg-theme-secondary-bg-color, #efeff4)" />
      <circle
        cx="40"
        cy="38"
        r="8.25"
        stroke="currentColor"
        strokeWidth="2.5"
        opacity="0.7"
      />
      <path
        d="M40 34.5v4.2l2.6 1.5"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity="0.7"
      />
    </svg>
  );
}
