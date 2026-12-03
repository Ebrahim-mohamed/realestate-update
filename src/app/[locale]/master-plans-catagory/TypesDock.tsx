"use client";

import { useMemo } from "react";
import { useParams } from "next/navigation";
import { getPhasesForFrame, getUnitsForFrame } from "./compoundUnits";
import { ShareSendButtons } from "@/app/components/ShareSendButtons";

// Edit the data of each type here. Leave a value as "" to show "—".
const TYPES = [
  { model: "model-1", letter: "A", area: "182", bedrooms: "3", bathrooms: "3", price: "5.45M" },
  { model: "model-2", letter: "B", area: "", bedrooms: "", bathrooms: "", price: "" },
  { model: "model-3", letter: "C", area: "", bedrooms: "", bathrooms: "", price: "" },
  { model: "model-4", letter: "D", area: "", bedrooms: "", bathrooms: "", price: "" },
];

const TEXT = {
  en: {
    title: "Property types",
    available: "Apartments available",
    sold: "Sold out",
    type: "Type",
    availableCount: "available",
    area: "Area",
    bedrooms: "Bedrooms",
    bathrooms: "Bathrooms",
    startingFrom: "Starting from",
    currency: "EGP",
    floorPlan: "Floor plan",
    arrow: "→",
    hint: "Choose a type to see its available apartments in green",
  },
  ar: {
    title: "أنواع الوحدات",
    available: "شقق متاحة",
    sold: "نفدت",
    type: "النوع",
    availableCount: "متاح",
    area: "المساحة",
    bedrooms: "غرف النوم",
    bathrooms: "الحمامات",
    startingFrom: "تبدأ من",
    currency: "ج.م",
    floorPlan: "المخطط",
    arrow: "←",
    hint: "اختر نوعًا لعرض شققه المتاحة باللون الأخضر",
  },
};

const GREEN = "#2f9e5b";
const RED = "#c0392b";

// The small image of a type (/assets/type-a.jpg ...). Hidden if the file does not exist.
function Thumb({
  letter,
  size,
  alt,
}: {
  letter: string;
  size: string;
  alt: string;
}) {
  return (
    <div className={`${size} shrink-0 rounded-[2rem] overflow-hidden bg-[#003349]/10`}>
      <img
        src={`/assets/type-${letter.toLowerCase()}.jpg`}
        alt={alt}
        className="w-full h-full object-cover"
        onError={(e) => {
          e.currentTarget.style.display = "none";
        }}
      />
    </div>
  );
}

export function TypesDock({
  selectedModel,
  select,
  onFloorPlan,
}: {
  selectedModel: string; // "" or "model-1" ... "model-4"
  select: (model: string) => void;
  onFloorPlan: (model: string) => void;
}) {
  const params = useParams();
  const isAr = params.locale === "ar";
  const x = isAr ? TEXT.ar : TEXT.en;
  const arabicFont = isAr ? " AlmaraiFont " : "";

  // Number of available apartments of each type (sold units and closed phases are not counted)
  const availableByModel = useMemo(() => {
    const closed = getPhasesForFrame(0)
      .filter((p) => p.phaseStatus === "closed")
      .map((p) => p.phaseName);
    const counts: Record<string, number> = {};
    getUnitsForFrame(0).forEach((u) => {
      if (u.unitStatus === "available" && !closed.includes(u.unitPhase)) {
        counts[u.unitType] = (counts[u.unitType] ?? 0) + 1;
      }
    });
    return counts;
  }, []);

  const hasSelection = TYPES.some((t) => t.model === selectedModel);
  const dash = <span className="opacity-30">—</span>;

  const valueCls =
    "font-serif text-[4.6rem] max-[1100px]:text-[8rem] max-[700px]:text-[5.6rem] leading-none whitespace-nowrap";
  const labelCls =
    "mt-[0.8rem] text-[2rem] max-[1100px]:text-[3.8rem] max-[700px]:text-[2.8rem] opacity-70";

  return (
    <div
      className={`
        fixed z-20 bottom-[3rem] start-[4rem] end-[4rem]
        max-[700px]:bottom-[2rem] max-[700px]:start-[2rem] max-[700px]:end-[2rem]
        grid grid-cols-[1fr_auto_1fr] items-center gap-[3rem]
        max-[1100px]:flex max-[1100px]:flex-col max-[1100px]:items-stretch max-[1100px]:gap-[5rem]
        p-[3rem] max-[1100px]:p-[6rem] max-[700px]:p-[4rem]
        rounded-[4.5rem] max-[1100px]:rounded-[7rem]
        bg-white/65 backdrop-blur-2xl backdrop-saturate-150
        border border-white/70
        shadow-[0_20px_80px_rgba(0,0,0,0.35),inset_0_1px_0_rgba(255,255,255,0.9)]
        text-[#003349]
        ${arabicFont}
      `}
    >
      <style>{`@keyframes dockIn{from{opacity:0;transform:scale(0.92)}to{opacity:1;transform:none}}`}</style>

      {/* LEFT: title + legend */}
      <div className="min-w-0 max-[1100px]:flex max-[1100px]:items-center max-[1100px]:justify-between max-[1100px]:gap-[4rem] max-[700px]:flex-col max-[700px]:items-start max-[700px]:gap-[2rem]">
        <h2 className="font-serif text-[5.4rem] max-[1100px]:text-[9rem] max-[700px]:text-[6rem] leading-[1.05] max-w-[26rem] max-[1100px]:max-w-none">
          {x.title}
        </h2>
        <div className="mt-[1.6rem] max-[1100px]:mt-0 flex flex-col gap-[0.8rem] text-[2rem] max-[1100px]:text-[3.8rem] max-[700px]:text-[2.8rem]">
          <span className="flex items-center gap-[1.2rem]">
            <i
              className="inline-block w-[1.6rem] h-[1.6rem] max-[1100px]:w-[3rem] max-[1100px]:h-[3rem] max-[700px]:w-[2.2rem] max-[700px]:h-[2.2rem] rounded-full"
              style={{ background: GREEN }}
            />
            {x.available}
          </span>
          <span className="flex items-center gap-[1.2rem]">
            <i
              className="inline-block w-[1.6rem] h-[1.6rem] max-[1100px]:w-[3rem] max-[1100px]:h-[3rem] max-[700px]:w-[2.2rem] max-[700px]:h-[2.2rem] rounded-full"
              style={{ background: RED }}
            />
            {x.sold}
          </span>
        </div>
      </div>

      {/* CENTER: the 4 type boxes. The chosen one grows in place. */}
      <div className="min-w-0 flex flex-col items-center gap-[2rem] max-[1100px]:gap-[4rem]">
        {!hasSelection && (
          <div className="text-center text-[2.4rem] max-[1100px]:text-[5rem] max-[700px]:text-[3.6rem] opacity-75">
            {x.hint}
          </div>
        )}

        <div className="flex items-center justify-center gap-[2rem] max-[1100px]:gap-[4rem] max-[1100px]:flex-wrap">
          {TYPES.map((t) => {
            const isActive = t.model === selectedModel;

            // ---------- the chosen type: big box ----------
            if (isActive) {
              return (
                <div
                  key={t.model}
                  className="
                    flex items-center gap-[3rem] max-[1100px]:flex-wrap max-[1100px]:justify-center max-[1100px]:gap-[5rem]
                    p-[2rem] max-[1100px]:p-[4rem]
                    rounded-[3.5rem] max-[1100px]:rounded-[5rem]
                    bg-white/90 border-[0.3rem] border-[#17324A]
                    shadow-[0_10px_40px_rgba(0,0,0,0.2)]
                    animate-[dockIn_0.35s_ease_both]
                  "
                >
                  <Thumb
                    letter={t.letter}
                    alt={`${x.type} ${t.letter}`}
                    size="w-[16rem] h-[16rem] max-[1100px]:w-[26rem] max-[1100px]:h-[26rem] max-[700px]:w-[18rem] max-[700px]:h-[18rem]"
                  />

                  <div className="shrink-0">
                    <div className="font-semibold text-[3.8rem] max-[1100px]:text-[7rem] max-[700px]:text-[4.6rem] leading-none">
                      {x.type} {t.letter}
                    </div>
                    <div
                      className="mt-[1rem] text-[2.4rem] max-[1100px]:text-[4.4rem] max-[700px]:text-[3.2rem] font-semibold"
                      style={{ color: GREEN }}
                    >
                      {availableByModel[t.model] ?? 0} {x.availableCount}
                    </div>
                  </div>

                  <div className="h-[12rem] w-[0.2rem] bg-[#003349]/15 max-[1100px]:hidden" />

                  <div className="flex items-start gap-[3rem] max-[1100px]:gap-[6rem] max-[700px]:gap-[3.5rem] max-[700px]:flex-wrap">
                    <div>
                      <div className={valueCls}>
                        {t.area ? (
                          <>
                            {t.area} m<sup className="text-[0.5em]">2</sup>
                          </>
                        ) : (
                          dash
                        )}
                      </div>
                      <div className={labelCls}>{x.area}</div>
                    </div>
                    <div>
                      <div className={valueCls}>{t.bedrooms || dash}</div>
                      <div className={labelCls}>{x.bedrooms}</div>
                    </div>
                    <div>
                      <div className={valueCls}>{t.bathrooms || dash}</div>
                      <div className={labelCls}>{x.bathrooms}</div>
                    </div>
                  </div>

                  <div className="h-[12rem] w-[0.2rem] bg-[#003349]/15 max-[1100px]:hidden" />

                  <div className="shrink-0">
                    <div className={valueCls}>
                      {t.price ? `${x.currency} ${t.price}` : dash}
                    </div>
                    <div className={labelCls}>{x.startingFrom}</div>
                  </div>

                  <button
                    type="button"
                    onClick={() => onFloorPlan(t.model)}
                    className="
                      shrink-0 flex items-center gap-[2rem] cursor-pointer
                      bg-[#17324A] hover:bg-[#003349] text-white font-semibold
                      rounded-[2.5rem] max-[1100px]:rounded-[4.5rem]
                      ps-[3rem] pe-[1.6rem] py-[2rem]
                      max-[1100px]:ps-[7rem] max-[1100px]:pe-[3.5rem] max-[1100px]:py-[4.4rem]
                      text-[2.8rem] max-[1100px]:text-[5.4rem] max-[700px]:text-[3.8rem]
                      hover:scale-105 duration-300
                    "
                  >
                    {x.floorPlan}
                    <span className="flex items-center justify-center rounded-[1.4rem] bg-white text-[#003349] w-[5.4rem] h-[5.4rem] max-[1100px]:w-[11rem] max-[1100px]:h-[11rem] max-[700px]:w-[8rem] max-[700px]:h-[8rem] text-[3rem] max-[1100px]:text-[6rem] max-[700px]:text-[4.4rem]">
                      {x.arrow}
                    </span>
                  </button>
                </div>
              );
            }

            // ---------- the other types: small boxes ----------
            return (
              <button
                key={t.model}
                type="button"
                onClick={() => select(t.model)}
                className="
                  flex flex-col items-center gap-[1rem] cursor-pointer
                  p-[1.6rem] max-[1100px]:p-[3rem]
                  rounded-[2.5rem] max-[1100px]:rounded-[4rem]
                  bg-white/70 hover:bg-white
                  shadow-[0_4px_20px_rgba(0,0,0,0.1)]
                  hover:scale-105 duration-300
                "
              >
                <Thumb
                  letter={t.letter}
                  alt={`${x.type} ${t.letter}`}
                  size="w-[12rem] h-[12rem] max-[1100px]:w-[22rem] max-[1100px]:h-[22rem] max-[700px]:w-[16rem] max-[700px]:h-[16rem]"
                />
                <span className="font-semibold text-[2.6rem] max-[1100px]:text-[5rem] max-[700px]:text-[3.4rem]">
                  {x.type} {t.letter}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* RIGHT: Share / Send */}
      <div className="min-w-0 flex justify-end max-[1100px]:justify-center">
        <ShareSendButtons className="shrink-0" />
      </div>
    </div>
  );
}