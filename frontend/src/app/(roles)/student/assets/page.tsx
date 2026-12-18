import { Suspense } from "react";
import { StudentAssetsPageClient } from "@/components/student/student-assets-page-client";

export const instant = false;

export default function StudentAssetsPage() {
  return (
    <Suspense
      fallback={
        <p className="text-center text-muted-foreground">Loading assets...</p>
      }
    >
      <StudentAssetsPageClient />
    </Suspense>
  );
}
