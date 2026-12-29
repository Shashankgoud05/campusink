interface BrandLogoProps {
  variant?: 'wordmark' | 'icon';
  size?: number;
  className?: string;
}

export function BrandLogo({ variant = 'wordmark', size = 32, className = '' }: BrandLogoProps) {
  return (
    <span className={`inline-flex items-center gap-2.5 select-none shrink-0 ${className}`}>
      <svg
        width={size}
        height={size}
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        {/* Crisp white & cobalt blue CampusInk mark */}
        <rect
          x="2"
          y="2"
          width="60"
          height="60"
          rx="14"
          fill="#FFFFFF"
          stroke="rgba(11,39,229,0.22)"
          strokeWidth="1.6"
        />
        {/* Cobalt blue rounded C-shaped printer chassis */}
        <path
          d="M23 14h21a5 5 0 0 1 5 5v6a3 3 0 0 1-3 3H25a3 3 0 0 0 0 6h18a3 3 0 0 1 3 3v8a5 5 0 0 1-5 5H23a9 9 0 0 1-9-9V23a9 9 0 0 1 9-9Z"
          fill="#0B27E5"
        />
        {/* Emerging angled white paper sheet with blue outline */}
        <path
          d="M24 31h19l9 12H33L24 31Z"
          fill="#FFFFFF"
          stroke="#0B27E5"
          strokeWidth="2.4"
          strokeLinejoin="round"
        />
      </svg>
      {variant === 'wordmark' && (
        <span className="font-display text-lg font-bold tracking-tight text-[#070E2E] whitespace-nowrap">
          Campus<span className="text-[#0B27E5]">Ink</span>
        </span>
      )}
    </span>
  );
}
