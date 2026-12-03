import { Suspense } from "react";
import BuildingExplorer from "@/app/components/building/BuildingExplorer";

export default function BuildingPage() {
  return (
    <Suspense fallback={null}>
      <BuildingExplorer />
    </Suspense>
  );
}