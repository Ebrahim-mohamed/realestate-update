"use client";
import { ShareSendButtons } from "../ShareSendButtons";
import {
  FLOOR_KEYS,
  availableCount,
  floorName,
  type Apartment,
  type FloorKey,
} from "./buildingData";

const TEXT = {
  en: {
    building: "Building",
    type: "Type",
    perFloor: "apartments per floor",
    of: "of",
    availableApts: "apartments available",
    each: "Each apartment",
    riseUp: "Rise up",
    back: "Back",
  },
  ar: {
    building: "مبنى",
    type: "النوع",
    perFloor: "شقق في الدور",
    of: "من",
    availableApts: "شقق متاحة",
    each: "مساحة كل شقة",
    riseUp: "اصعد",
    back: "رجوع",
  },
};

const GREEN = "#6f9a6a";
const RED = "#b5442c";

// 4 small squares, one per apartment: green = available, red = sold
function Squares({ apartments }: { apartments: Apartment[] }) {
  return (
    <div className="flex gap-[0.7rem] max-[1100px]:gap-[1.2rem]">
      {apartments.map((a) => (
        <i
          key={a.id}
          className="block w-[1.8rem] h-[1.8rem] max-[1100px]:w-[3.4rem] max-[1100px]:h-[3.4rem] rounded-[0.4rem] max-[1100px]:rounded-[0.8rem]"
          style={{ background: a.status === "available" ? GREEN : RED }}
        />
      ))}
    </div>
  );
}

// The bottom bar of the building page and of the floor page:
// back + building name, the 4 floors (the selected one is big), Share / Send.
export default function BuildingBar({
  isAr,
  building,
  typeLetter,
  area,
  mode,
  selected,
  apartments,
  onSelect,
  onRiseUp,
  onBack,
}: {
  isAr: boolean;
  building: string;
  typeLetter: string;
  area: number;
  mode: "building" | "floor";
  selected: FloorKey;
  apartments: Record<FloorKey, Apartment[]>;
  onSelect: (key: FloorKey) => void;
  onRiseUp: () => void;
  onBack: () => void;
}) {
  const x = isAr ? TEXT.ar : TEXT.en;
  const selectedApts = apartments[selected];
  const free = availableCount(selectedApts);
  const canRise = free > 0;

  const nameCls =
    "font-semibold text-[3.2rem] max-[1100px]:text-[6rem] max-[700px]:text-[4.2rem] leading-none whitespace-nowrap";
  const valueCls =
    "font-serif text-[4.6rem] max-[1100px]:text-[8rem] max-[700px]:text-[5.6rem] leading-none whitespace-nowrap";
  const labelCls =
    "mt-[0.8rem] text-[2rem] max-[1100px]:text-[3.8rem] max-[700px]:text-[2.8rem] opacity-70";

  return (
    <div
      className={`
        absolute z-20 bottom-[3rem] start-[4rem] end-[4rem]
        max-[700px]:bottom-[2rem] max-[700px]:start-[2rem] max-[700px]:end-[2rem]
        flex items-center gap-[3rem] max-[1100px]:flex-col max-[1100px]:items-stretch max-[1100px]:gap-[5rem]
        p-[2.4rem] max-[1100px]:p-[6rem] max-[700px]:p-[4rem]
        rounded-[4.5rem] max-[1100px]:rounded-[7rem]
        bg-white/65 backdrop-blur-2xl backdrop-saturate-150
        border border-white/70
        shadow-[0_20px_80px_rgba(0,0,0,0.35),inset_0_1px_0_rgba(255,255,255,0.9)]
        text-[#003349]
        ${isAr ? " AlmaraiFont " : ""}
      `}
    >
      {/* Back + building name */}
      <div className="shrink-0 flex items-center gap-[2.4rem] max-[1100px]:gap-[5rem]">
        <button
          type="button"
          aria-label={x.back}
          onClick={onBack}
          className="
            shrink-0 flex items-center justify-center rounded-full cursor-pointer
            w-[9rem] h-[9rem] max-[1100px]:w-[16rem] max-[1100px]:h-[16rem] max-[700px]:w-[11rem] max-[700px]:h-[11rem]
            bg-white text-[#003349] text-[4rem] max-[1100px]:text-[7.5rem] max-[700px]:text-[5rem]
            shadow-[0_4px_16px_rgba(0,0,0,0.12)] hover:scale-110 duration-300
          "
        >
          {isAr ? "→" : "←"}
        </button>
        <div>
          <div className="font-serif text-[5.2rem] max-[1100px]:text-[10rem] max-[700px]:text-[6.4rem] leading-none whitespace-nowrap">
            {x.building} {building}
          </div>
          <div className="mt-[1rem] text-[2.2rem] max-[1100px]:text-[4.2rem] max-[700px]:text-[3rem] opacity-70">
            {x.type} {typeLetter} · 4 {x.perFloor}
          </div>
        </div>
      </div>

      {/* The 4 floors */}
      <div className="flex-1 min-w-0 flex items-center gap-[2rem] max-[1100px]:gap-[4rem] max-[1100px]:flex-wrap max-[1100px]:justify-center">
        {FLOOR_KEYS.map((key) => {
          if (key !== selected) {
            return (
              <button
                key={key}
                type="button"
                onClick={() => onSelect(key)}
                className="
                  flex flex-col items-center gap-[1.4rem] cursor-pointer
                  px-[3rem] py-[2.4rem] max-[1100px]:px-[6rem] max-[1100px]:py-[4.4rem]
                  rounded-[3rem] max-[1100px]:rounded-[5rem]
                  bg-white/70 hover:bg-white
                  shadow-[0_4px_20px_rgba(0,0,0,0.1)]
                  hover:scale-105 duration-300
                "
              >
                <span className={nameCls}>{floorName(key, isAr)}</span>
                <Squares apartments={apartments[key]} />
              </button>
            );
          }
          return (
            <div
              key={key}
              className="
                flex-1 min-w-0 flex items-center gap-[3rem] max-[1100px]:flex-wrap max-[1100px]:gap-[5rem] max-[1100px]:justify-center
                p-[2rem] max-[1100px]:p-[4rem]
                rounded-[3.5rem] max-[1100px]:rounded-[5rem]
                bg-white/90 border-[0.3rem] border-[#17324A]
                animate-[barIn_0.35s_ease_both]
              "
            >
              <style>{`@keyframes barIn{from{opacity:0;transform:translateY(1.5rem)}to{opacity:1;transform:none}}`}</style>
              <div className="shrink-0 flex flex-col gap-[1.4rem] max-[1100px]:gap-[2.4rem]">
                <span className={nameCls}>{floorName(key, isAr)}</span>
                <Squares apartments={selectedApts} />
              </div>

              <div className="h-[10rem] w-[0.2rem] bg-[#003349]/15 max-[1100px]:hidden" />

              <div className="shrink-0">
                <div className={valueCls}>
                  {free} <span className="text-[0.6em] opacity-60">{x.of}</span> 4
                </div>
                <div className={labelCls}>{x.availableApts}</div>
              </div>

              <div className="h-[10rem] w-[0.2rem] bg-[#003349]/15 max-[1100px]:hidden" />

              <div className="shrink-0">
                <div className={valueCls}>
                  {area} {isAr ? "م" : "m"}
                  <sup className="text-[0.5em]">2</sup>
                </div>
                <div className={labelCls}>{x.each}</div>
              </div>

              {mode === "building" && (
                <button
                  type="button"
                  disabled={!canRise}
                  onClick={onRiseUp}
                  className="
                    ms-auto shrink-0 flex items-center gap-[2rem] cursor-pointer
                    bg-[#17324A] hover:bg-[#003349] text-white font-semibold
                    rounded-[2.5rem] max-[1100px]:rounded-[4.5rem]
                    ps-[3.5rem] pe-[2rem] py-[2.4rem]
                    max-[1100px]:ps-[7rem] max-[1100px]:pe-[3.5rem] max-[1100px]:py-[4.4rem]
                    text-[3rem] max-[1100px]:text-[5.4rem] max-[700px]:text-[3.8rem]
                    hover:scale-105 duration-300
                    disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:scale-100
                  "
                >
                  {x.riseUp}
                  <span className="flex items-center justify-center rounded-[1.4rem] bg-white text-[#003349] w-[6rem] h-[6rem] max-[1100px]:w-[11rem] max-[1100px]:h-[11rem] max-[700px]:w-[8rem] max-[700px]:h-[8rem] text-[3.2rem] max-[1100px]:text-[6rem] max-[700px]:text-[4.4rem]">
                    ↑
                  </span>
                </button>
              )}
            </div>
          );
        })}
      </div>

      {/* Share / Send */}
      <ShareSendButtons
        unit={`${x.building} ${building}`}
        className="shrink-0 max-[1100px]:justify-center"
      />
    </div>
  );
}