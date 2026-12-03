"use client";
import { useEffect, useRef, useState } from "react";
import InquiryFormDialog from "../InquiryFormDialog";
import { ShareSendButtons } from "../ShareSendButtons";
import {
  FACADE,
  FLOORS,
  HOTSPOTS,
  floorName,
  getApartmentPlanImage,
  getPlanShapes,
  type Apartment,
  type FloorKey,
} from "./buildingData";

type Tab = "overview" | "payment" | "gallery" | "plan";

const TEXT = {
  en: {
    building: "Building",
    type: "Type",
    overview: "Overview",
    payment: "Payment",
    gallery: "Gallery",
    plan: "2D plan",
    area: "Area",
    bedrooms: "Bedrooms",
    bathrooms: "Bathrooms",
    totalPrice: "Total price",
    egp: "EGP",
    perM2: "per m²",
    plans: "Plans from 6 to 10 years",
    enter360: "Enter 360°",
    inquire: "Inquire about",
    soon360: "360° tour coming soon",
    soonPlan: "Plan coming soon",
    down: "Down payment (10%)",
    years: "years",
    month: "month",
    sqm: "m",
  },
  ar: {
    building: "مبنى",
    type: "النوع",
    overview: "نظرة عامة",
    payment: "الدفع",
    gallery: "المعرض",
    plan: "المخطط",
    area: "المساحة",
    bedrooms: "غرف النوم",
    bathrooms: "الحمامات",
    totalPrice: "السعر الإجمالي",
    egp: "ج.م",
    perM2: "للمتر",
    plans: "خطط سداد من 6 إلى 10 سنوات",
    enter360: "ادخل 360°",
    inquire: "استفسر عن",
    soon360: "جولة 360° قريبًا",
    soonPlan: "المخطط قريبًا",
    down: "الدفعة المقدمة (10%)",
    years: "سنوات",
    month: "شهر",
    sqm: "م",
  },
};

const fmt = (n: number) => Math.round(n).toLocaleString("en-US");

// The apartment page: the plan on the left, the info on the right.
export default function ApartmentView({
  apt,
  building,
  floor,
  model,
  isAr,
  onBack,
}: {
  apt: Apartment;
  building: string;
  floor: FloorKey;
  model: string;
  isAr: boolean;
  onBack: () => void;
}) {
  const x = isAr ? TEXT.ar : TEXT.en;
  const [tab, setTab] = useState<Tab>("overview");
  const [toast, setToast] = useState(false);
  const [planOk, setPlanOk] = useState(true);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    []
  );

  const enter360 = () => {
    setToast(true);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setToast(false), 2500);
  };

  const planImage = getApartmentPlanImage(model);
  const floorInfo = FLOORS[floor];
  const down = apt.price * 0.1;

  // The apartment cut out of the floor image (2D plan tab)
  const shape = getPlanShapes(floor, apt.id)[0] ?? [];
  const xs = shape.map((p) => p[0]);
  const ys = shape.map((p) => p[1]);
  const pad = 40;
  const vx = Math.min(...xs) - pad;
  const vy = Math.min(...ys) - pad;
  const vw = Math.max(...xs) - Math.min(...xs) + pad * 2;
  const vh = Math.max(...ys) - Math.min(...ys) + pad * 2;

  const statValue =
    "font-serif text-[5rem] max-[1100px]:text-[9rem] max-[700px]:text-[6rem] leading-none";
  const statLabel =
    "mt-[1rem] text-[2.2rem] max-[1100px]:text-[4rem] max-[700px]:text-[2.8rem] opacity-70";
  const tabs: [Tab, string][] = [
    ["overview", x.overview],
    ["payment", x.payment],
    ["gallery", x.gallery],
    ["plan", x.plan],
  ];

  return (
    <div
      className={`
        absolute inset-0 z-30 overflow-hidden
        pt-[38rem] pb-[4rem] px-[4rem] max-[1100px]:pt-[44rem] max-[700px]:px-[2rem] max-[1100px]:overflow-y-auto
        flex gap-[4rem] max-[1100px]:flex-col max-[1100px]:gap-[5rem]
        bg-gradient-to-br from-[#e8e2d6] to-[#f6f3ed]
        ${isAr ? " AlmaraiFont " : ""}
      `}
      style={{ animation: "aptFade 0.6s ease both" }}
    >
      <style>{`@keyframes aptFade{from{opacity:0}to{opacity:1}}`}</style>

      {/* ---------------- Left: the apartment plan ---------------- */}
      <div className="flex-1 min-w-0 min-h-0 flex items-center justify-center max-[1100px]:flex-none">
        <div className="relative h-full max-h-full aspect-square max-w-full max-[1100px]:h-auto max-[1100px]:w-full rounded-[4rem] max-[1100px]:rounded-[7rem] bg-[#b9b9c9] overflow-hidden">
          {planOk ? (
            <img
              src={planImage}
              alt={x.plan}
              draggable={false}
              className="absolute inset-0 w-full h-full object-contain"
              onError={() => setPlanOk(false)}
            />
          ) : (
            <div className="absolute inset-0 flex items-center justify-center text-[3rem] max-[1100px]:text-[6rem] text-[#003349]/60">
              {x.soonPlan}
            </div>
          )}

          {/* 360 hotspots (dummy) */}
          {planOk &&
            HOTSPOTS.map((h) => (
              <button
                key={h.label.en}
                type="button"
                onClick={enter360}
                className="absolute flex items-center gap-[1rem] cursor-pointer hover:scale-110 duration-300"
                style={{
                  left: `${h.x}%`,
                  top: `${h.y}%`,
                  transform: "translate(-50%, -50%)",
                }}
              >
                <span className="flex items-center justify-center rounded-full bg-[#17324A] text-white border-[0.4rem] border-white shadow-[0_4px_14px_rgba(0,0,0,0.3)] w-[6.4rem] h-[6.4rem] text-[2rem] max-[1100px]:w-[10rem] max-[1100px]:h-[10rem] max-[1100px]:text-[3.2rem] font-semibold">
                  360
                </span>
                <span className="rounded-full bg-white/95 text-[#003349] px-[2rem] py-[1rem] text-[2.2rem] max-[1100px]:text-[4rem] max-[1100px]:px-[3.4rem] max-[1100px]:py-[1.8rem] shadow-[0_4px_14px_rgba(0,0,0,0.2)] whitespace-nowrap">
                  {isAr ? h.label.ar : h.label.en}
                </span>
              </button>
            ))}

          {/* Enter 360 */}
          <button
            type="button"
            onClick={enter360}
            className="
              absolute bottom-[3rem] end-[3rem] flex items-center gap-[2rem] cursor-pointer
              bg-[#17324A] hover:bg-[#003349] text-white font-semibold
              rounded-full ps-[1.2rem] pe-[4rem] py-[1.2rem]
              text-[3rem] max-[1100px]:text-[5.4rem] max-[1100px]:pe-[7rem] max-[1100px]:ps-[2rem] max-[1100px]:py-[2rem]
              shadow-[0_8px_30px_rgba(0,0,0,0.35)] hover:scale-105 duration-300
            "
          >
            <span className="flex items-center justify-center rounded-full bg-white text-[#17324A] w-[7rem] h-[7rem] max-[1100px]:w-[12rem] max-[1100px]:h-[12rem]">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="w-[3.6rem] h-[3.6rem] max-[1100px]:w-[6rem] max-[1100px]:h-[6rem]"
                aria-hidden
              >
                <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z" />
                <circle cx="12" cy="12" r="3" />
              </svg>
            </span>
            {x.enter360}
          </button>

          {/* "coming soon" message */}
          {toast && (
            <div
              className="absolute bottom-[14rem] left-1/2 -translate-x-1/2 rounded-full bg-[#003349] text-white px-[3rem] py-[1.4rem] text-[2.6rem] max-[1100px]:text-[4.6rem] whitespace-nowrap shadow-[0_8px_30px_rgba(0,0,0,0.35)]"
              style={{ animation: "aptFade 0.3s ease both" }}
            >
              {x.soon360}
            </div>
          )}
        </div>
      </div>

      {/* ---------------- Right: the info ---------------- */}
      <div
        className="
          w-[80rem] shrink-0 min-h-0 flex flex-col
          max-[1100px]:w-full max-[1100px]:flex-none
          p-[4rem] max-[1100px]:p-[7rem] max-[700px]:p-[4rem]
          rounded-[4rem] max-[1100px]:rounded-[7rem]
          bg-white/90 text-[#003349]
          shadow-[0_8px_40px_rgba(0,0,0,0.12)]
        "
      >
        {/* Back + title + Share / Send */}
        <div className="flex items-start gap-[2.4rem] max-[1100px]:gap-[5rem] max-[700px]:flex-wrap">
          <button
            type="button"
            aria-label="Back"
            onClick={onBack}
            className="
              shrink-0 flex items-center justify-center rounded-full cursor-pointer
              w-[8rem] h-[8rem] max-[1100px]:w-[15rem] max-[1100px]:h-[15rem] max-[700px]:w-[10rem] max-[700px]:h-[10rem]
              border border-[#003349]/20 bg-white text-[3.6rem] max-[1100px]:text-[7rem] max-[700px]:text-[4.6rem]
              hover:scale-110 duration-300
            "
          >
            {isAr ? "→" : "←"}
          </button>
          <div className="flex-1 min-w-0">
            <div className="uppercase tracking-[0.25rem] text-[2rem] max-[1100px]:text-[3.8rem] max-[700px]:text-[2.6rem] opacity-70 leading-snug">
              {x.building} {building} · {floorName(floor, isAr, true)} · {x.type}{" "}
              {apt.letter}
            </div>
            <div className="mt-[0.6rem] font-serif text-[8rem] max-[1100px]:text-[15rem] max-[700px]:text-[10rem] leading-none">
              {apt.number}
            </div>
          </div>
          <ShareSendButtons
            unit={apt.number}
            className="shrink-0 max-[700px]:w-full max-[700px]:justify-center"
          />
        </div>

        {/* Tabs */}
        <div className="mt-[3rem] max-[1100px]:mt-[6rem] flex p-[0.7rem] rounded-full bg-[#003349]/[0.07]">
          {tabs.map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setTab(key)}
              className={`
                flex-1 rounded-full cursor-pointer duration-300 whitespace-nowrap
                py-[1.8rem] max-[1100px]:py-[3.4rem] max-[700px]:py-[2.4rem]
                text-[2.6rem] max-[1100px]:text-[4.6rem] max-[700px]:text-[3rem]
                ${
                  tab === key
                    ? "bg-white font-semibold shadow-[0_4px_14px_rgba(0,0,0,0.12)]"
                    : "opacity-70 hover:opacity-100"
                }
              `}
            >
              {label}
            </button>
          ))}
        </div>

        {/* Tab content */}
        <div className="flex-1 min-h-0 overflow-y-auto mt-[3rem] max-[1100px]:mt-[6rem]">
          {tab === "overview" && (
            <div>
              <div className="grid grid-cols-3 gap-[2rem] pb-[3rem] border-b border-[#003349]/10">
                <div>
                  <div className={statValue}>
                    {apt.area} {x.sqm}
                    <sup className="text-[0.5em]">2</sup>
                  </div>
                  <div className={statLabel}>{x.area}</div>
                </div>
                <div>
                  <div className={statValue}>{apt.bedrooms}</div>
                  <div className={statLabel}>{x.bedrooms}</div>
                </div>
                <div>
                  <div className={statValue}>{apt.baths}</div>
                  <div className={statLabel}>{x.bathrooms}</div>
                </div>
              </div>

              <div className="mt-[3rem]">
                <div className="text-[2.2rem] max-[1100px]:text-[4rem] max-[700px]:text-[2.8rem] opacity-70">
                  {x.totalPrice}
                </div>
                <div className="mt-[1rem] font-serif text-[8.4rem] max-[1100px]:text-[15rem] max-[700px]:text-[9rem] leading-none">
                  {x.egp} {fmt(apt.price)}
                </div>
                <div className="mt-[1.4rem] text-[2.2rem] max-[1100px]:text-[4rem] max-[700px]:text-[2.8rem] opacity-70">
                  {x.egp} {fmt(apt.pricePerM2)} {x.perM2}
                </div>
                <button
                  type="button"
                  onClick={() => setTab("payment")}
                  className="mt-[2.4rem] text-[2.4rem] max-[1100px]:text-[4.4rem] max-[700px]:text-[3rem] text-[#2f7a45] underline underline-offset-[0.6rem] cursor-pointer"
                >
                  {x.plans}
                </button>
              </div>
            </div>
          )}

          {tab === "payment" && (
            <div className="flex flex-col gap-[1.6rem] max-[1100px]:gap-[3rem]">
              <div className="flex items-center justify-between rounded-[2.4rem] bg-[#003349]/[0.06] px-[3rem] py-[2.4rem] max-[1100px]:px-[5rem] max-[1100px]:py-[4rem] text-[2.8rem] max-[1100px]:text-[4.8rem] max-[700px]:text-[3.4rem]">
                <span>{x.down}</span>
                <span className="font-serif font-semibold">
                  {x.egp} {fmt(down)}
                </span>
              </div>
              {[6, 8, 10].map((years) => (
                <div
                  key={years}
                  className="flex items-center justify-between rounded-[2.4rem] bg-[#003349]/[0.06] px-[3rem] py-[2.4rem] max-[1100px]:px-[5rem] max-[1100px]:py-[4rem] text-[2.8rem] max-[1100px]:text-[4.8rem] max-[700px]:text-[3.4rem]"
                >
                  <span>
                    {years} {x.years}
                  </span>
                  <span className="font-serif font-semibold">
                    {x.egp} {fmt((apt.price - down) / (years * 12))} / {x.month}
                  </span>
                </div>
              ))}
            </div>
          )}

          {tab === "gallery" && (
            <div className="grid grid-cols-2 gap-[2rem] max-[1100px]:gap-[4rem]">
              {[FACADE.image, floorInfo.image].map((src) => (
                <img
                  key={src}
                  src={src}
                  alt=""
                  draggable={false}
                  className="w-full aspect-[4/3] object-cover rounded-[2.4rem] max-[1100px]:rounded-[4rem]"
                />
              ))}
              {planOk && (
                <img
                  src={planImage}
                  alt=""
                  draggable={false}
                  className="w-full aspect-[4/3] object-contain bg-[#b9b9c9] rounded-[2.4rem] max-[1100px]:rounded-[4rem]"
                />
              )}
            </div>
          )}

          {tab === "plan" && shape.length > 0 && (
            <svg
              viewBox={`${vx} ${vy} ${vw} ${vh}`}
              className="w-full max-h-full rounded-[2.4rem] max-[1100px]:rounded-[4rem]"
            >
              <image
                href={floorInfo.image}
                x={0}
                y={0}
                width={floorInfo.w}
                height={floorInfo.h}
              />
              <polygon
                points={shape.map(([px, py]) => `${px},${py}`).join(" ")}
                fill="rgba(111,154,106,0.4)"
                stroke="#fff"
                strokeWidth={3}
                strokeLinejoin="round"
              />
            </svg>
          )}
        </div>

        {/* Buttons */}
        <div className="mt-[3rem] max-[1100px]:mt-[6rem] flex gap-[2rem] max-[1100px]:gap-[4rem] max-[700px]:flex-col">
          <button
            type="button"
            onClick={enter360}
            className="
              flex-1 flex items-center justify-center cursor-pointer
              border border-[#003349]/30 bg-white hover:bg-[#003349]/5 text-[#003349]
              rounded-[2.5rem] max-[1100px]:rounded-[4.5rem]
              py-[2.6rem] max-[1100px]:py-[5rem] max-[700px]:py-[3.6rem]
              text-[2.8rem] max-[1100px]:text-[5rem] max-[700px]:text-[3.6rem]
              duration-300 hover:scale-[1.02]
            "
          >
            {x.enter360}
          </button>
          <div className="flex-[1.5] flex">
            <InquiryFormDialog
              content="inquiry-form"
              unit={apt.number}
              trigger={(open) => (
                <button
                  type="button"
                  onClick={open}
                  className="
                    w-full flex items-center justify-between gap-[2rem] cursor-pointer
                    bg-[#17324A] hover:bg-[#003349] text-white font-semibold
                    rounded-[2.5rem] max-[1100px]:rounded-[4.5rem]
                    ps-[3.5rem] pe-[1.8rem] py-[1.8rem]
                    max-[1100px]:ps-[7rem] max-[1100px]:pe-[3rem] max-[1100px]:py-[3rem]
                    text-[2.8rem] max-[1100px]:text-[5rem] max-[700px]:text-[3.6rem]
                    duration-300 hover:scale-[1.02]
                  "
                >
                  <span className="flex items-center justify-between flex-1 gap-[2rem]">
                    <span>{x.inquire}</span>
                    <span>{apt.number}</span>
                  </span>
                  <span className="flex items-center justify-center rounded-[1.4rem] bg-white text-[#003349] w-[6.4rem] h-[6.4rem] max-[1100px]:w-[11rem] max-[1100px]:h-[11rem] text-[3.2rem] max-[1100px]:text-[6rem]">
                    {isAr ? "←" : "→"}
                  </span>
                </button>
              )}
            />
          </div>
        </div>
      </div>
    </div>
  );
}