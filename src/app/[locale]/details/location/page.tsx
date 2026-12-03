"use client";
import { AllLocationsGoogleMapComponent } from "@/app/components/AllLocationsGoogleMap";
import { LocationSidebar } from "@/app/components/LocationSidebar";
import {
  buildFallbackEtas,
  locations,
  type Eta,
} from "@/app/components/locationsData";
import { useState } from "react";

const categories = [
  "landmarks",
  "hospitals",
  "education",
  "shopping",
  "entertainment",
];

export default function Location() {
  const [selected, setSelected] = useState("");
  const [activeId, setActiveId] = useState<number | null>(null);
  const [etas, setEtas] = useState<Record<number, Eta>>(buildFallbackEtas);

  // Changing the category clears the selected place
  const pickCategory = (name: string) => {
    setSelected(name);
    setActiveId(null);
  };

  const activeLocation =
    activeId !== null ? locations.find((l) => l.id === activeId) : undefined;

  return (
    <div className="flex w-full h-full gap-[2.5rem] max-[1100px]:flex-col">
      {/* Map: 4/5 of the width */}
      <div className="flex-[4] min-w-0 min-h-0 max-[1100px]:flex-[3]">
        <AllLocationsGoogleMapComponent
          selected={selected}
          activeId={activeId}
          setActiveId={setActiveId}
          setEtas={setEtas}
        />
      </div>

      {/* Categories + the time box: 1/5 of the width */}
      <LocationSidebar
        selected={selected}
        setSelected={pickCategory}
        content={categories}
        activeLocation={activeLocation}
        eta={activeLocation ? etas[activeLocation.id] : undefined}
      />
    </div>
  );
}