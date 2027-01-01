import { Suspense } from "react";
import  {OverviewClient} from "@/components/overview/Overview-Client";

export default function OverviewPage() {
  return (
    <Suspense fallback={<p className="text-sm text-muted-foreground">Loading overview…</p>}>
      <OverviewClient />
    </Suspense>
  );
}

