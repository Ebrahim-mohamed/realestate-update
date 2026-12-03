"use client";

import { useParams, useRouter } from "next/navigation";
import Image from "next/image";
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog";
import { TransformComponent, TransformWrapper } from "react-zoom-pan-pinch";

const TEXT = {
  en: {
    type: "Type",
    area: "Area",
    bedrooms: "Bedrooms",
    bathrooms: "Bathrooms",
    startingFrom: "Starting from",
    currency: "EGP",
    available: "available",
    view: "View on Master Plan",
    soon: "Plan coming soon",
    arrow: "→",
  },
  ar: {
    type: "النوع",
    area: "المساحة",
    bedrooms: "غرف النوم",
    bathrooms: "الحمامات",
    startingFrom: "تبدأ من",
    currency: "ج.م",
    available: "متاح",
    view: "عرض على المخطط العام",
    soon: "المخطط قريبًا",
    arrow: "←",
  },
};

export function TypeCard({
  letter,
  plan,
  area,
  bedrooms,
  bathrooms,
  price,
  available,
  modelParam,
}: {
  letter: string;
  plan: string | null;
  area: string;
  bedrooms: string;
  bathrooms: string;
  price: string;
  available: number | null;
  modelParam: string; // e.g. "model-1", sent to the master plan page
}) {
  const router = useRouter();
  const params = useParams();
  const isAr = params.locale === "ar";
  const x = isAr ? TEXT.ar : TEXT.en;
  const arabicFont = isAr ? " AlmaraiFont " : "";

  const goToMasterPlan = () => {
    router.push(`/${params.locale}/master-plans-catagory?model=${modelParam}`);
  };

  const valueCls =
    "font-serif text-[5rem] max-[1100px]:text-[9rem] max-[700px]:text-[6.5rem] leading-none";
  const labelCls =
    "mt-[1rem] text-[2.2rem] max-[1100px]:text-[4.4rem] max-[700px]:text-[3.2rem] opacity-70";

  const dash = <span className="opacity-30">—</span>;

  return (
    <div
      className={`
        flex-1 min-w-0 flex flex-col gap-[3rem] max-[1100px]:gap-[5rem]
        p-[3rem] max-[1100px]:p-[6rem] max-[700px]:p-[4rem]
        rounded-[3.5rem] max-[1100px]:rounded-[6rem]
        bg-white text-[#003349]
        shadow-[0_8px_40px_rgba(0,0,0,0.12)]
        max-[1100px]:min-h-[160rem] max-[700px]:min-h-[120rem]
        ${arabicFont}
      `}
    >
      {/* Type pill */}
      <div>
        <span
          className="
            inline-block rounded-full bg-[#17324A] text-white font-semibold
            px-[2.6rem] py-[1rem] text-[2.4rem]
            max-[1100px]:px-[5rem] max-[1100px]:py-[2rem] max-[1100px]:text-[5rem]
            max-[700px]:px-[3.6rem] max-[700px]:py-[1.4rem] max-[700px]:text-[3.6rem]
          "
        >
          {x.type} {letter}
        </span>
      </div>

      {/* Plan (click to open the zoomable plan) */}
      {plan ? (
        <Dialog>
          <DialogTrigger asChild>
            <div className="flex-1 min-h-[30rem] flex items-center justify-center cursor-zoom-in rounded-[2.5rem] overflow-hidden hover:scale-[1.02] duration-300">
              <img
                src={plan}
                alt={`${x.type} ${letter}`}
                className="max-w-full max-h-full object-contain"
              />
            </div>
          </DialogTrigger>

          <DialogContent className="!w-[90%] !h-[90%] rounded-[2.5rem] !max-w-none flex flex-col justify-center items-center bg-white [button[data-slot='dialog-close']]:w-20">
            <TransformWrapper
              initialScale={1}
              minScale={1}
              maxScale={6}
              wheel={{ step: 0.1 }}
              doubleClick={{ disabled: false }}
              pinch={{ step: 5 }}
            >
              <TransformComponent>
                <Image
                  src={plan}
                  width={2000}
                  height={2000}
                  alt={`${x.type} ${letter}`}
                  className="w-full h-full object-contain"
                />
              </TransformComponent>
            </TransformWrapper>
          </DialogContent>
        </Dialog>
      ) : (
        <div className="flex-1 min-h-[30rem] flex items-center justify-center rounded-[2.5rem] border border-dashed border-[#003349]/15 text-[2.4rem] max-[1100px]:text-[4.6rem] max-[700px]:text-[3.4rem] opacity-60 text-center px-[2rem]">
          {x.soon}
        </div>
      )}

      {/* Area / bedrooms / bathrooms */}
      <div className="grid grid-cols-3 gap-[2rem]">
        <div>
          <div className={valueCls}>
            {area ? (
              <>
                {area} m<sup className="text-[0.5em]">2</sup>
              </>
            ) : (
              dash
            )}
          </div>
          <div className={labelCls}>{x.area}</div>
        </div>
        <div>
          <div className={valueCls}>{bedrooms || dash}</div>
          <div className={labelCls}>{x.bedrooms}</div>
        </div>
        <div>
          <div className={valueCls}>{bathrooms || dash}</div>
          <div className={labelCls}>{x.bathrooms}</div>
        </div>
      </div>

      {/* Starting from */}
      <div className="flex items-end justify-between gap-[2rem]">
        <span className="text-[2.2rem] max-[1100px]:text-[4.4rem] max-[700px]:text-[3.2rem] opacity-70">
          {x.startingFrom}
        </span>
        <span className="font-serif text-[4.4rem] max-[1100px]:text-[8rem] max-[700px]:text-[5.6rem] leading-none">
          {price ? `${x.currency} ${price}` : dash}
        </span>
      </div>

      {/* Button -> master plan */}
      <button
        type="button"
        onClick={goToMasterPlan}
        className="
          group w-full flex items-center justify-between gap-[2rem] cursor-pointer
          bg-[#17324A] hover:bg-[#003349] text-white text-start
          rounded-[2.5rem] max-[1100px]:rounded-[4.5rem]
          px-[3rem] py-[2.6rem]
          max-[1100px]:px-[6rem] max-[1100px]:py-[5rem]
          max-[700px]:px-[4rem] max-[700px]:py-[3.4rem]
          text-[2.6rem] max-[1100px]:text-[5rem] max-[700px]:text-[3.6rem]
          duration-300 hover:scale-[1.02]
        "
      >
        <span>
          {available !== null && `${available} ${x.available} · `}
          {x.view}
        </span>
        <span
          className="
            shrink-0 flex items-center justify-center rounded-[1.4rem] bg-white text-[#003349]
            w-[6rem] h-[6rem] text-[3.2rem]
            max-[1100px]:w-[11rem] max-[1100px]:h-[11rem] max-[1100px]:text-[6rem] max-[1100px]:rounded-[3rem]
            max-[700px]:w-[8rem] max-[700px]:h-[8rem] max-[700px]:text-[4.4rem]
            group-hover:scale-110 duration-300
          "
        >
          {x.arrow}
        </span>
      </button>
    </div>
  );
}