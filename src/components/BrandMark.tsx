export function BrandMark({ light = false, size = 32 }: { light?: boolean; size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 36 36"
      fill="none"
      aria-hidden="true"
      style={{ flexShrink: 0 }}
    >
      <rect
        width="36"
        height="36"
        rx="10"
        fill={light ? '#EDE8F5' : '#3D52A0'}
      />
      <rect
        x="8"
        y="8"
        width="9"
        height="9"
        rx="2.6"
        fill={light ? '#3D52A0' : '#EDE8F5'}
      />
      <rect x="19" y="8" width="9" height="20" rx="2.6" fill="#7091E6" />
      <rect x="8" y="19" width="9" height="9" rx="2.6" fill="#ADBBDA" />
    </svg>
  );
}
