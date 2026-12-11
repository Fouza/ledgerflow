import { Suspense } from "react";
import EntityDetail from "@/pages/EntityDetail";

// useSearchParams in the page requires Suspense in Next.js App Router (matches loading UX).
export default function EntityDetailRoute() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[40vh] items-center justify-center text-sm text-muted-foreground">
          Loading…
        </div>
      }
    >
      <EntityDetail />
    </Suspense>
  );
}
