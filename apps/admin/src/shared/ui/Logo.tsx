// C-41: the N mark from Des/brand/logo-mark.svg; colour comes from the parent (`primary`).
export function Logo({ size = 20 }: { size?: number }) {
  return (
    <svg
      viewBox="-17 -18 34 36"
      width={(size * 23) / 24}
      height={size}
      aria-hidden="true"
      focusable="false"
    >
      <path
        fill="currentColor"
        d="M-17,-4 L-10,-12 L0,0 L-14,18 L-17,16 Z M17,4 L10,12 L0,0 L14,-18 L17,-16 Z"
      />
    </svg>
  );
}
