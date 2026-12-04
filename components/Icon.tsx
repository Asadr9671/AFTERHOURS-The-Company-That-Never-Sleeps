const shapes: Record<string, React.ReactNode> = {
  sun: (
    <>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l2 2m10 10 2 2M5 19l2-2M17 7l2-2" />
    </>
  ),
  sunrise: (
    <>
      <path d="M2 17h20M5 21h14M6 17a6 6 0 0 1 12 0M12 3v4M3 9l3 2m15-2-3 2" />
    </>
  ),
  sunset: (
    <>
      <path d="M2 17h20M5 21h14M6 17a6 6 0 0 1 12 0M12 2v6m-3-3 3 3 3-3" />
    </>
  ),
  moon: <path d="M20.5 15.2A8.7 8.7 0 0 1 8.8 3.5a9 9 0 1 0 11.7 11.7Z" />,
  stars: (
    <>
      <path d="m9 4 1.6 5.4L16 11l-5.4 1.6L9 18l-1.6-5.4L2 11l5.4-1.6ZM18 2v5m-2.5-2.5h5M19 15v5m-2.5-2.5h5" />
    </>
  ),
  play: <path fill="currentColor" stroke="none" d="M7 3.5v17l14-8.5Z" />,
  pause: <path d="M8 5v14m8-14v14" strokeWidth="4" />,
  cube: (
    <>
      <path d="m12 2 9 5v10l-9 5-9-5V7Zm-9 5 9 5 9-5m-9 5v10" />
    </>
  ),
  expand: <path d="M9 3H3v6m12-6h6v6M3 15v6h6m12-6v6h-6" />,
  close: <path d="m5 5 14 14m0-14L5 19" />,
  menu: <path d="M3 7h18M3 16h18" />,
  clock: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 6v6l4 2" />
    </>
  ),
  layers: (
    <>
      <path d="m12 3 10 5-10 5L2 8Zm-10 9 10 5 10-5M2 16l10 5 10-5" />
    </>
  ),
  check: <path d="m4 12 5 5L20 6" />,
};
export function Icon({ name, size = 20 }: { name: string; size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {shapes[name]}
    </svg>
  );
}
export function Brand() {
  return (
    <span className="brand">
      <svg aria-hidden="true" width="30" height="30" viewBox="0 0 32 32">
        {Array.from({ length: 12 }, (_, i) => (
          <path
            key={i}
            d="M16 1v10"
            transform={`rotate(${i * 30} 16 16)`}
            stroke="#ee603b"
            strokeWidth="3.3"
          />
        ))}
      </svg>
      AFTERHOURS<sup>™</sup>
    </span>
  );
}
