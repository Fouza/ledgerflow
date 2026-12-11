"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { forwardRef } from "react";
import { cn } from "@/lib/utils";

// Replaces react-router NavLink: supports legacy `to` + `end` props used by AppSidebar.
interface NavLinkCompatProps
  extends Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, "href"> {
  href?: string;
  to?: string;
  end?: boolean;
  className?: string;
  activeClassName?: string;
  pendingClassName?: string;
}

const NavLink = forwardRef<HTMLAnchorElement, NavLinkCompatProps>(
  (
    { className, activeClassName, pendingClassName, href, to, end, ...props },
    ref
  ) => {
    const pathname = usePathname();
    const target = href ?? to ?? "/";
    const isActive = end
      ? pathname === target
      : target === "/"
        ? pathname === "/"
        : pathname === target || pathname.startsWith(`${target}/`);

    return (
      <Link
        ref={ref}
        href={target}
        className={cn(className, isActive && activeClassName)}
        {...props}
      />
    );
  }
);

NavLink.displayName = "NavLink";

export { NavLink };
