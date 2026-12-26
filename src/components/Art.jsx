import Pic from "./Pic";

/** A 3D picture: a name from public/images/art, or the address of an uploaded picture. It is decoration, so screen readers skip it. */
export default function Art({ name, className = "", sizes = "22rem", preload, float = true }) {
  return <Pic src={name.startsWith("/") ? name : `/images/art/${name}.webp`} width={1200} height={1044} quality={90} sizes={sizes} preload={preload} className={`h-auto object-contain ${float ? "a-float" : ""} ${className}`} />;
}

/** Soft gold ribbon behind a section, as in the page design. */
export function Ribbon({ className = "", flip }) {
  return (
    <svg viewBox="0 0 900 160" preserveAspectRatio="none" aria-hidden="true" className={`pointer-events-none absolute -z-10 ${flip ? "-scale-x-100" : ""} ${className}`}>
      <defs><linearGradient id="ribbon" x1="0" x2="1"><stop stopColor="#f3d99a" stopOpacity="0" /><stop offset=".55" stopColor="#e8bd62" stopOpacity=".75" /><stop offset="1" stopColor="#f7e6bd" stopOpacity=".25" /></linearGradient></defs>
      <path d="M0 150C180 120 280 20 470 22S760 92 900 40V58C760 112 650 46 470 38S180 132 0 150Z" fill="url(#ribbon)" />
    </svg>
  );
}
