"use client";

import { useCallback } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

// React Router's useSearchParams setters don't exist in Next; this mirrors the tuple API for ported pages.
export function useNextSearchParams() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const setSearchParams = useCallback(
    (
      next: URLSearchParams | ((prev: URLSearchParams) => URLSearchParams),
      opts?: { replace?: boolean }
    ) => {
      const prev = new URLSearchParams(searchParams.toString());
      const resolved = typeof next === "function" ? next(prev) : next;
      const q = resolved.toString();
      const url = q ? `${pathname}?${q}` : pathname;
      if (opts?.replace) router.replace(url);
      else router.push(url);
    },
    [pathname, router, searchParams]
  );

  return [searchParams, setSearchParams] as const;
}
