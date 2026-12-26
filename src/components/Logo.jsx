// The client's logo, redrawn as SVG so it stays sharp at every size.
export function LogoMark({ className = "" }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src="/images/logo-mark.svg" alt="" width={958} height={742} className={className} />;
}

// Horizontal version: mark on the left, name on the right.
export default function Logo({ className = "" }) {
  return (
    <span className={`inline-flex ${className}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/images/logo.svg" alt="GRINVEST Financial Services LLP" width={3346} height={742} className="h-[3.4rem] w-auto" />
    </span>
  );
}
