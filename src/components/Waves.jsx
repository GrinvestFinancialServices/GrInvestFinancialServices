// The fine gold contour lines at the page edges.
export default function Waves({ className = "", flip = false, id }) {
  return (
    <svg viewBox="0 0 220 320" preserveAspectRatio="none" aria-hidden="true"
      className={`pointer-events-none absolute -z-10 [mask-image:linear-gradient(#000_60%,transparent)] ${flip ? "-scale-x-100" : ""} ${className}`}>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#f0c46b" stopOpacity="0.15" /><stop offset="0.5" stopColor="#d9a036" stopOpacity="0.75" /><stop offset="1" stopColor="#f0c46b" stopOpacity="0.05" />
        </linearGradient>
      </defs>
      {Array.from({ length: 13 }, (_, i) => (
        <path key={i} fill="none" stroke={`url(#${id})`} strokeWidth="0.9"
          d={`M0 ${40 + i * 13}C${50 - i * 2} ${90 + i * 12} ${30 + i} ${200 + i * 5} ${100 - i * 3} ${250 + i * 4}S${190 - i * 4} ${300 + i} ${220 - i * 3} 320`} />
      ))}
    </svg>
  );
}
