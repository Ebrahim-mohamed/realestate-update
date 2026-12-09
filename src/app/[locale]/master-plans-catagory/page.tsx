"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import ClickableImageSequence from "./ClickableimageSection";
import { TypesDock } from "./TypesDock";

// Where the "Floor plan" button goes: /en/details/floor-plans (or /ar/details/floor-plans)
const FLOOR_PLAN_ROUTE = "details/floor-plans";

export default function MasterPlansCategory() {
  const params = useParams();
  const router = useRouter();

  const [selectedModel, setSelectedModel] = useState(""); // "" or "model-1" ... "model-4"

  // Coming from the floor plan page ("View on Master Plan"): ?model=model-1 selects that type
  useEffect(() => {
    const model = new URLSearchParams(window.location.search).get("model");
    if (model && /^model-[1-4]$/.test(model)) setSelectedModel(model);
  }, []);

  const handleSelect = (model: string) => {
    setSelectedModel(model);
  };

  // The "Floor plan" button of the dock opens the floor plans page of the chosen type
  const handleFloorPlan = (model: string) => {
    router.push(`/${params.locale}/${FLOOR_PLAN_ROUTE}?model=${model}`);
  };

  return (
    <>
      {/* Full screen 3D master plan (fixed, so it escapes the layout padding; the header stays on top) */}
      <div className="fixed inset-0 w-screen h-screen z-10 overflow-hidden bg-black">
        <ClickableImageSequence
          fullScreen
          selectedModel={selectedModel}
          link={`/${params.locale}/building`}
        />
      </div>

      {/* Floating glass dock at the bottom with the types */}
      <TypesDock
        selectedModel={selectedModel}
        select={handleSelect}
        onFloorPlan={handleFloorPlan}
      />
    </>
  );
}