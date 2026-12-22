"use client";
import { usePathname } from "next/navigation";

// Renders children everywhere except the admin panel, and except any extra
// path prefixes passed in `hideOn` (e.g. a campaign landing page that has its
// own sign-up form and should not show the site-wide lead popup).
export default function PublicOnly({
  children,
  hideOn = [],
}: {
  children: React.ReactNode;
  hideOn?: string[];
}) {
  const pathname = usePathname();
  if (pathname?.startsWith("/admin")) return null;
  if (hideOn.some((p) => pathname?.startsWith(p))) return null;
  return <>{children}</>;
}
