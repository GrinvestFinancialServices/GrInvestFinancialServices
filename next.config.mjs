const dev = process.env.NODE_ENV !== "production";
const google = "https://*.google-analytics.com https://*.analytics.google.com https://www.googletagmanager.com";
const csp = [
  "default-src 'self'", `script-src 'self' 'unsafe-inline'${dev ? " 'unsafe-eval'" : ""} https://www.googletagmanager.com`, "style-src 'self' 'unsafe-inline'", `img-src 'self' data: blob: ${google}`, "font-src 'self' data:",
  `connect-src 'self' ${google}${dev ? " ws:" : ""}`, "frame-src https://www.tradingview-widget.com https://www.youtube-nocookie.com https://www.google.com", "object-src 'none'", "base-uri 'self'", "form-action 'self'", "frame-ancestors 'none'",
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: csp },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
  { key: "Strict-Transport-Security", value: "max-age=31536000; includeSubDomains" },
];

/** @type {import('next').NextConfig} */
const nextConfig = {
  poweredByHeader: false,
  images: { qualities: [75, 90], remotePatterns: [new URL("https://i.ytimg.com/vi/**"), new URL("https://lh3.googleusercontent.com/a/**"), new URL("https://lh3.googleusercontent.com/a-/**")] }, // 90 is for the 3D pictures, so their edges stay sharp
  experimental: { cpus: 2, serverActions: { bodySizeLimit: "5mb" } }, // keeps memory use low on small machines and hosts
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
};

export default nextConfig;
