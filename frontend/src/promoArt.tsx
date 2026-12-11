type ArtProps = {
  className?: string;
};

export function PromoHeroArt({ className }: ArtProps) {
  return (
    <svg
      className={className}
      viewBox="0 0 360 180"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden
    >
      <defs>
        <linearGradient id="promoSky" x1="0" y1="0" x2="360" y2="180" gradientUnits="userSpaceOnUse">
          <stop stopColor="var(--promo-art-sky-a, #d7ebf8)" />
          <stop offset="1" stopColor="var(--promo-art-sky-b, #f3f7fb)" />
        </linearGradient>
      </defs>
      <rect width="360" height="180" rx="20" fill="url(#promoSky)" />
      <path
        d="M0 122c28-18 52-28 78-26 34 3 48 24 82 22 31-2 46-24 78-22 28 2 48 18 72 14 18-3 32-14 50-28v98H0V122Z"
        fill="var(--promo-art-ground, #b7d3e8)"
        opacity="0.55"
      />
      <circle cx="286" cy="46" r="18" fill="var(--promo-art-sun, #f0c96a)" opacity="0.9" />
      <rect
        x="48"
        y="58"
        width="168"
        height="72"
        rx="16"
        fill="var(--promo-art-panel, #ffffff)"
        stroke="var(--promo-art-stroke, #8fb4d1)"
        strokeWidth="2"
      />
      <circle cx="78" cy="94" r="14" stroke="var(--promo-art-accent, #2a7ab8)" strokeWidth="3.5" />
      <path
        d="M88 104l10 10"
        stroke="var(--promo-art-accent, #2a7ab8)"
        strokeWidth="3.5"
        strokeLinecap="round"
      />
      <rect x="104" y="82" width="88" height="8" rx="4" fill="var(--promo-art-line, #c5d8e8)" />
      <rect x="104" y="98" width="62" height="8" rx="4" fill="var(--promo-art-line, #c5d8e8)" />
      <rect
        x="236"
        y="74"
        width="76"
        height="56"
        rx="14"
        fill="var(--promo-art-panel, #ffffff)"
        stroke="var(--promo-art-stroke, #8fb4d1)"
        strokeWidth="2"
      />
      <path
        d="M258 96h32M258 108h20"
        stroke="var(--promo-art-accent, #2a7ab8)"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <circle cx="286" cy="88" r="5" fill="var(--promo-art-accent, #2a7ab8)" />
    </svg>
  );
}

export function PromoStepTopicArt({ className }: ArtProps) {
  return (
    <svg
      className={className}
      viewBox="0 0 88 72"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden
    >
      <rect
        x="8"
        y="10"
        width="72"
        height="52"
        rx="12"
        fill="var(--promo-art-panel, #ffffff)"
        stroke="var(--promo-art-stroke, #8fb4d1)"
        strokeWidth="2"
      />
      <rect x="20" y="24" width="40" height="6" rx="3" fill="var(--promo-art-line, #c5d8e8)" />
      <rect x="20" y="36" width="28" height="6" rx="3" fill="var(--promo-art-line, #c5d8e8)" />
      <path
        d="M58 42l8 8M66 42l-8 8"
        stroke="var(--promo-art-accent, #2a7ab8)"
        strokeWidth="2.5"
        strokeLinecap="round"
        opacity="0"
      />
      <circle cx="62" cy="46" r="10" fill="var(--promo-art-accent, #2a7ab8)" />
      <path
        d="M62 41v10M57 46h10"
        stroke="#fff"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function PromoStepWatchArt({ className }: ArtProps) {
  return (
    <svg
      className={className}
      viewBox="0 0 88 72"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden
    >
      <circle
        cx="44"
        cy="36"
        r="22"
        fill="var(--promo-art-panel, #ffffff)"
        stroke="var(--promo-art-stroke, #8fb4d1)"
        strokeWidth="2"
      />
      <circle
        cx="44"
        cy="36"
        r="14"
        stroke="var(--promo-art-accent, #2a7ab8)"
        strokeWidth="2.5"
        strokeDasharray="4 5"
      />
      <path
        d="M44 26v11l7 4"
        stroke="var(--promo-art-accent, #2a7ab8)"
        strokeWidth="2.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M18 20c6-4 12-4 18 0M70 20c-6-4-12-4-18 0"
        stroke="var(--promo-art-stroke, #8fb4d1)"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function PromoStepNotifyArt({ className }: ArtProps) {
  return (
    <svg
      className={className}
      viewBox="0 0 88 72"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden
    >
      <rect
        x="16"
        y="18"
        width="56"
        height="40"
        rx="12"
        fill="var(--promo-art-panel, #ffffff)"
        stroke="var(--promo-art-stroke, #8fb4d1)"
        strokeWidth="2"
      />
      <path
        d="M30 34h28M30 44h18"
        stroke="var(--promo-art-line, #c5d8e8)"
        strokeWidth="4"
        strokeLinecap="round"
      />
      <circle cx="62" cy="24" r="10" fill="var(--promo-art-accent, #2a7ab8)" />
      <path
        d="M62 19.5v5.2l3.2 1.9"
        stroke="#fff"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function PromoArrow({ className }: ArtProps) {
  return (
    <svg
      className={className}
      width="20"
      height="28"
      viewBox="0 0 20 28"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden
    >
      <path
        d="M10 2v18"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <path
        d="M4 16l6 8 6-8"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
