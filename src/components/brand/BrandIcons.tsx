// Брэндийн гарын авлагын дүрслэлийн icon-ууд: хоёр өнгөтэй, гол хэсэг нь
// брэндийн хөх (`stroke-brand`), нэг жижиг хэсэг нь terracotta (`stroke-coral`).
// cosmo.mn-ийн `components/site/brand-icons.tsx`-ээс (Brand icon set.ai) авсан.
// Нүүр хуудасны карт гэх мэт дүрслэлд л хэрэглэнэ. Сум, chevron, хаах зэрэг
// энгийн UI icon нь lucide-react хэвээр.
//
// Шинэ icon хэрэгтэй бол lucide-ийн 24px замыг Grid24StrokeIcon-д хийж,
// нэг жижиг хэсгийг нь coral болгоно.

interface BrandIconProps {
  className?: string;
}

function StrokeIcon({
  className,
  children,
}: BrandIconProps & { children: React.ReactNode }) {
  return (
    <svg
      viewBox="0 0 96 96"
      fill="none"
      strokeWidth={7}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      className={className}
    >
      {children}
    </svg>
  );
}

function Grid24StrokeIcon({
  className,
  children,
}: BrandIconProps & { children: React.ReactNode }) {
  return (
    <StrokeIcon className={className}>
      <g transform="translate(-3.6 -3.6) scale(4.3)" strokeWidth={1.63}>
        {children}
      </g>
    </StrokeIcon>
  );
}

/** Сургалт */
export function GraduationIcon({ className }: BrandIconProps) {
  return (
    <Grid24StrokeIcon className={className}>
      <path
        className="stroke-brand"
        d="M21.42 10.92a1 1 0 0 0-.02-1.84L12.83 5.18a2 2 0 0 0-1.66 0L2.6 9.08a1 1 0 0 0 0 1.83l8.57 3.91a2 2 0 0 0 1.66 0zM6 12.5V16a6 3 0 0 0 12 0v-3.5"
      />
      <path className="stroke-coral" d="M22 10v6" />
    </Grid24StrokeIcon>
  );
}

/** Хоолны цэс */
export function SoupIcon({ className }: BrandIconProps) {
  return (
    <Grid24StrokeIcon className={className}>
      <path
        className="stroke-brand"
        d="M12 21a9 9 0 0 0 9-9H3a9 9 0 0 0 9 9ZM7 21h10M19.5 12 22 6"
      />
      <path
        className="stroke-coral"
        d="M16.25 3c.27.1.8.53.75 1.36-.06.83-.93 1.2-1 2.02-.05.78.34 1.24.73 1.62M11.25 3c.27.1.8.53.74 1.36-.05.83-.93 1.2-.98 2.02-.06.78.33 1.24.72 1.62M6.25 3c.27.1.8.53.75 1.36-.06.83-.93 1.2-1 2.02-.05.78.34 1.24.74 1.62"
      />
    </Grid24StrokeIcon>
  );
}

/** Температур */
export function ThermometerIcon({ className }: BrandIconProps) {
  return (
    <Grid24StrokeIcon className={className}>
      <path
        className="stroke-brand"
        d="M14 4v10.54a4 4 0 1 1-4 0V4a2 2 0 0 1 4 0Z"
      />
      <path className="stroke-coral" d="M12 9.5v8" />
    </Grid24StrokeIcon>
  );
}

/** Хүнсний нөөц (агуулах) */
export function WarehouseIcon({ className }: BrandIconProps) {
  return (
    <StrokeIcon className={className}>
      <path
        className="stroke-brand"
        d="M12 39L48 15L84 39V78A6 6 0 0 1 78 84H18A6 6 0 0 1 12 78Z"
      />
      <path className="stroke-brand" d="M30 84V54H66V84" />
      <path className="stroke-coral" d="M38 65H58M38 75H58" />
    </StrokeIcon>
  );
}

/** Админ хэсэг */
export function DashboardIcon({ className }: BrandIconProps) {
  return (
    <Grid24StrokeIcon className={className}>
      <rect className="stroke-brand" x="3" y="3" width="7" height="9" rx="1" />
      <rect className="stroke-coral" x="14" y="3" width="7" height="5" rx="1" />
      <rect className="stroke-brand" x="14" y="12" width="7" height="9" rx="1" />
      <rect className="stroke-brand" x="3" y="16" width="7" height="5" rx="1" />
    </Grid24StrokeIcon>
  );
}

/** Компьютер, техник хэрэгсэл */
export function MonitorIcon({ className }: BrandIconProps) {
  return (
    <Grid24StrokeIcon className={className}>
      <rect className="stroke-brand" x="2" y="3" width="20" height="14" rx="2" />
      <path className="stroke-coral" d="M8 21h8M12 17v4" />
    </Grid24StrokeIcon>
  );
}
