"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import TracedStage, { type Region } from "./TracedStage";
import StepBar from "./StepBar";
import BuildingBar from "./BuildingBar";
import ApartmentView from "./ApartmentView";
import {
  ALL_VIDEOS,
  APT_IDS,
  FACADE,
  FLOORS,
  FLOOR_KEYS,
  availableCount,
  floorName,
  getApartments,
  getFacadeShapes,
  getPlanShapes,
  getTypeInfo,
  type Apartment,
  type FloorKey,
} from "./buildingData";

// Shows the "Edit shapes" button so you can drag the vertices and copy the JSON.
// Set to false when the tracing is finished.
const ENABLE_EDITOR = true;

// intro = building video, building = building image, floorVideo = floor video,
// floor = floor plan image, apartment = apartment page
type Stage = "intro" | "building" | "floorVideo" | "floor" | "apartment";

const TEXT = {
  en: {
    loading: "Loading...",
    skip: "Skip video",
    back: "Back",
    available: "Available",
    sold: "Sold",
    of: "of",
    availableShort: "available",
  },
  ar: {
    loading: "جارٍ التحميل...",
    skip: "تخطي الفيديو",
    back: "رجوع",
    available: "متاح",
    sold: "مباع",
    of: "من",
    availableShort: "متاح",
  },
};

const glass =
  "backdrop-blur-xl backdrop-saturate-150 border border-white/30 shadow-[0_8px_32px_rgba(0,0,0,0.25),inset_0_1px_0_rgba(255,255,255,0.4)]";

// Downloads the videos completely in the background (after the first video is ready),
// so playing them later never waits for the network.
function useBlobUrls(urls: string[], start: boolean) {
  const [map, setMap] = useState<Record<string, string>>({});
  useEffect(() => {
    if (!start) return;
    let cancelled = false;
    const created: string[] = [];
    (async () => {
      for (const u of urls) {
        try {
          const res = await fetch(u);
          if (!res.ok) continue;
          const blob = await res.blob();
          if (cancelled) return;
          const objectUrl = URL.createObjectURL(blob);
          created.push(objectUrl);
          setMap((prev) => ({ ...prev, [u]: objectUrl }));
        } catch {
          // the normal src of the video is used
        }
      }
    })();
    return () => {
      cancelled = true;
      created.forEach((u) => URL.revokeObjectURL(u));
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [start]);
  return map;
}

// A video layer. It stays mounted (and buffered) all the time, only its visibility changes.
function StageVideo({
  src,
  active,
  z,
  onDone,
  onReady,
}: {
  src: string;
  active: boolean;
  z: number;
  onDone: () => void;
  onReady?: () => void;
}) {
  const ref = useRef<HTMLVideoElement>(null);
  const activeRef = useRef(active);
  const doneRef = useRef(onDone);
  activeRef.current = active;
  doneRef.current = onDone;
  const [current, setCurrent] = useState(src);

  // switch to the fully downloaded copy, but never while the video is playing
  useEffect(() => {
    if (!active) setCurrent(src);
  }, [src, active]);

  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    if (active) {
      try {
        v.currentTime = 0;
      } catch {
        // not ready yet, it starts from the beginning anyway
      }
      const p = v.play();
      if (p) {
        p.catch(() => {
          if (activeRef.current) doneRef.current(); // the browser blocked it: skip the video
        });
      }
    } else {
      v.pause();
    }
  }, [active]);

  return (
    <video
      ref={ref}
      src={current}
      muted
      playsInline
      preload="auto"
      onCanPlay={onReady}
      onEnded={() => activeRef.current && doneRef.current()}
      onError={() => activeRef.current && doneRef.current()} // a missing video never blocks the flow
      className="absolute inset-0 w-full h-full object-cover bg-black"
      style={{
        zIndex: z,
        opacity: active ? 1 : 0,
        visibility: active ? "visible" : "hidden",
        pointerEvents: "none",
        transition: active
          ? "opacity 0.5s ease"
          : "opacity 0s linear 0.6s, visibility 0s linear 0.6s",
      }}
    />
  );
}

export default function BuildingExplorer() {
  const params = useParams();
  const router = useRouter();
  const search = useSearchParams();
  const isAr = params.locale === "ar";
  const t = isAr ? TEXT.ar : TEXT.en;

  const building = search.get("unit-number") ?? "1";
  const model = search.get("model") ?? "model-1";
  const typeInfo = getTypeInfo(model);

  const [stage, setStage] = useState<Stage>("intro");
  const [floor, setFloor] = useState<FloorKey>("third"); // the floor that is open
  const [barFloor, setBarFloor] = useState<FloorKey>("third"); // the floor shown in the bar (building image)
  const [selectedApt, setSelectedApt] = useState<Apartment | null>(null);
  const [booted, setBooted] = useState(false);

  // Loading screen until the first video can play (never longer than 6 seconds)
  useEffect(() => {
    const id = setTimeout(() => setBooted(true), 6000);
    return () => clearTimeout(id);
  }, []);

  // The other videos are downloaded completely once the first one is ready
  const floorVideoUrls = useMemo(() => ALL_VIDEOS.slice(1), []);
  const blobs = useBlobUrls(floorVideoUrls, booted);

  // Stacking order: the layer that becomes active is put on top, so it fades in over the old one
  const zCounter = useRef(1);
  const [zMap, setZMap] = useState<Record<string, number>>({});
  const activeLayer =
    stage === "intro"
      ? "video-intro"
      : stage === "building"
      ? "facade"
      : stage === "floorVideo"
      ? `video-${floor}`
      : stage === "floor"
      ? `floor-${floor}`
      : null;
  useEffect(() => {
    if (!activeLayer) return;
    zCounter.current += 1;
    const z = zCounter.current;
    setZMap((prev) => ({ ...prev, [activeLayer]: z }));
  }, [activeLayer]);
  const zOf = (id: string) => zMap[id] ?? 1;

  // Dummy data of all the apartments of this building
  const aptsByFloor = useMemo(() => {
    const out = {} as Record<FloorKey, Apartment[]>;
    FLOOR_KEYS.forEach((k) => {
      out[k] = getApartments(building, k, model);
    });
    return out;
  }, [building, model]);

  // Floors on the building image: green if any apartment is available, red if none
  const facadeRegions: Region[] = useMemo(
    () =>
      FLOOR_KEYS.map((key) => {
        const n = availableCount(aptsByFloor[key]);
        return {
          id: key,
          label: floorName(key, isAr),
          sublabel: `${n} ${t.of} 4 ${t.availableShort}`,
          status: n > 0 ? "available" : "sold",
          shapes: getFacadeShapes(key),
          clickable: n > 0,
        };
      }),
    [aptsByFloor, isAr, t]
  );

  // Apartments on the open floor plan: green if available, red if sold
  const aptRegions: Region[] = useMemo(
    () =>
      APT_IDS.map((id) => {
        const apt = aptsByFloor[floor].find((a) => a.id === id)!;
        return {
          id,
          label: apt.number,
          sublabel: apt.status === "available" ? t.available : t.sold,
          status: apt.status,
          shapes: getPlanShapes(floor, id),
          clickable: apt.status === "available",
        };
      }),
    [aptsByFloor, floor, t]
  );

  // ---------------- actions ----------------
  const openFloor = (key: FloorKey) => {
    setFloor(key);
    setBarFloor(key);
    setSelectedApt(null);
    setStage("floorVideo"); // the floor video plays, then the floor plan appears
  };

  const onSelectApartment = (id: string) => {
    const apt = aptsByFloor[floor].find((a) => a.id === id);
    if (apt && apt.status === "available") {
      setSelectedApt(apt);
      setStage("apartment");
    }
  };

  const goBack = () => {
    if (stage === "apartment") {
      setStage("floor");
    } else if (stage === "floor" || stage === "floorVideo") {
      setStage("building");
    } else {
      router.push(`/${params.locale}/master-plans-catagory`);
    }
  };

  // Click on a step of the progress bar = same as pressing the back arrow until that step
  const goToStep = (n: number) => {
    if (n === 1) {
      router.push(`/${params.locale}/master-plans-catagory`);
    } else if (n === 2) {
      setSelectedApt(null);
      setStage("building");
    } else if (n === 3) {
      setSelectedApt(null);
      setStage("floor");
    }
  };

  const isVideo = stage === "intro" || stage === "floorVideo";
  const step = stage === "apartment" ? 4 : stage === "floor" || stage === "floorVideo" ? 3 : 2;

  return (
    <div className="fixed inset-0 w-screen h-screen z-10 overflow-hidden bg-black">
      {/* ---- all videos, mounted from the start (buffered, never lag) ---- */}
      <StageVideo
        src={FACADE.video}
        active={stage === "intro"}
        z={zOf("video-intro")}
        onDone={() => setStage("building")}
        onReady={() => setBooted(true)}
      />
      {FLOOR_KEYS.map((key) => (
        <StageVideo
          key={key}
          src={blobs[FLOORS[key].video] ?? FLOORS[key].video}
          active={stage === "floorVideo" && floor === key}
          z={zOf(`video-${key}`)}
          onDone={() => setStage("floor")}
        />
      ))}

      {/* ---- the building image (4 floors) ---- */}
      <TracedStage
        src={FACADE.image}
        imgW={FACADE.w}
        imgH={FACADE.h}
        regions={facadeRegions}
        active={stage === "building"}
        z={zOf("facade")}
        selectedId={barFloor}
        onSelect={(id) => openFloor(id as FloorKey)}
        onHover={(id) => setBarFloor(id as FloorKey)}
        labelMode="hover"
        fit="cover"
        editable={ENABLE_EDITOR}
      />

      {/* ---- the 4 floor plan images (4 apartments each) ---- */}
      {FLOOR_KEYS.map((key) => (
        <TracedStage
          key={key}
          src={FLOORS[key].image}
          imgW={FLOORS[key].w}
          imgH={FLOORS[key].h}
          regions={key === floor ? aptRegions : []}
          active={stage === "floor" && floor === key}
          z={zOf(`floor-${key}`)}
          onSelect={onSelectApartment}
          labelMode="always"
          fit="cover"
          editable={ENABLE_EDITOR}
        />
      ))}

      {/* ---- bottom bar: building and floor pages ---- */}
      {(stage === "building" || stage === "floor") && (
        <BuildingBar
          isAr={isAr}
          building={building}
          typeLetter={typeInfo.letter}
          area={typeInfo.area}
          mode={stage}
          selected={stage === "floor" ? floor : barFloor}
          apartments={aptsByFloor}
          onSelect={(key) => {
            if (stage === "floor") {
              if (key !== floor) openFloor(key);
            } else {
              setBarFloor(key);
            }
          }}
          onRiseUp={() => openFloor(barFloor)}
          onBack={goBack}
        />
      )}

      {/* ---- videos: back + skip ---- */}
      {isVideo && (
        <div
          className={`absolute z-20 bottom-[3rem] start-[4rem] end-[4rem] flex items-center justify-between gap-[2rem] max-[700px]:bottom-[2rem] ${
            isAr ? " AlmaraiFont " : ""
          }`}
        >
          <button
            type="button"
            onClick={goBack}
            className={`px-[4rem] py-[2.2rem] rounded-full bg-[#003349]/55 hover:bg-[#003349]/75 text-white text-[3rem] max-[1100px]:text-[5rem] max-[700px]:text-[4rem] font-semibold hover:scale-105 duration-300 cursor-pointer ${glass}`}
          >
            {t.back}
          </button>
          <button
            type="button"
            onClick={() => setStage(stage === "intro" ? "building" : "floor")}
            className={`px-[4rem] py-[2.2rem] rounded-full bg-[#003349]/55 hover:bg-[#003349]/75 text-white text-[3rem] max-[1100px]:text-[5rem] max-[700px]:text-[4rem] font-semibold hover:scale-105 duration-300 cursor-pointer ${glass}`}
          >
            {t.skip}
          </button>
        </div>
      )}

      {/* ---- apartment page ---- */}
      {stage === "apartment" && selectedApt && (
        <ApartmentView
          apt={selectedApt}
          building={building}
          floor={floor}
          model={model}
          isAr={isAr}
          onBack={goBack}
        />
      )}

      {/* ---- steps: Compound > Building > Floor > Apartment > 360 ---- */}
      <StepBar current={step} isAr={isAr} onStep={goToStep} />

      {/* ---- loading screen (until the first video can play) ---- */}
      <div
        className={`absolute inset-0 z-[60] bg-black flex items-center justify-center text-white text-[3.4rem] max-[1100px]:text-[6rem] duration-700 ${
          booted ? "opacity-0 pointer-events-none" : "opacity-100"
        } ${isAr ? " AlmaraiFont " : ""}`}
      >
        {t.loading}
      </div>
    </div>
  );
}