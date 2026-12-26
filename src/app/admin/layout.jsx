export const metadata = { title: { default: "Admin", template: "%s | GRINVEST Admin" }, robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default function AdminLayout({ children }) {
  return children;
}
