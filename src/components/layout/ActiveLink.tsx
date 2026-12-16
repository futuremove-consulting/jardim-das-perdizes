"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { NavItem } from "@/lib/routes";

/**
 * Nav link with an accessible active state (aria-current="page"). The visual
 * active treatment mirrors the hover treatment (brand color) so the two never
 * compete — the active page is simply "already here".
 */
export default function ActiveLink({
  path,
  label,
  className = "",
  closeDisclosure = false,
}: NavItem & { className?: string; closeDisclosure?: boolean }) {
  const pathname = usePathname();
  // "/" is only active on the exact home page; section hubs match by prefix
  // (e.g. /para-morar/ is active for /para-morar/ and its future children).
  const normalized = pathname.replace(/\/+$/, "") || "/";
  const target = path.replace(/\/+$/, "") || "/";
  const isActive =
    target === "/" ? normalized === "/" : normalized.startsWith(target);

  return (
    <Link
      href={path}
      onClick={closeDisclosure ? (event) => {
        if (event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
        const details = event.currentTarget.closest("details");
        if (details) details.open = false;
      } : undefined}
      aria-current={isActive ? "page" : undefined}
      className={`${isActive ? "text-brand" : "hover:text-brand"} ${className}`.trim()}
    >
      {label}
    </Link>
  );
}