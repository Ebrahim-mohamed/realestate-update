"use client";
import { useTranslations } from "next-intl";
import { useParams } from "next/navigation";
import { CategoryIcon } from "./CategoryIcon";
import { etaKm, etaMinutes, type Eta, type LocationItem } from "./locationsData";

const TEXT = {
  en: {
    driveTime: "Drive time",
    pickCategory: "Pick a category to see it on the map",
    pickPlace: "Pick a place on the map",
    minFrom: "min from Etala",
    km: "km",
  },
  ar: {
    driveTime: "زمن القيادة",
    pickCategory: "اختر فئة لعرضها على الخريطة",
    pickPlace: "اختر مكانًا على الخريطة",
    minFrom: "دقيقة من إتالا",
    km: "كم",
  },
};

// The right column: the category boxes + the box under them with the time from Etala.
export function LocationSidebar({
  selected,
  setSelected,
  content,
  activeLocation,
  eta,
}: {
  selected: string;
  setSelected: (name: string) => void;
  content: string[];
  activeLocation?: LocationItem;
  eta?: Eta;
}) {
  const t = useTranslations("NavBars");
  const params = useParams();
  const isAr = params.locale === "ar";
  const x = isAr ? TEXT.ar : TEXT.en;
  const arabicFont = isAr ? " AlmaraiFont " : "";

  return (
    <div
      className={`
        flex flex-col gap-[2rem] flex-1 min-w-0 min-h-0
        max-[1100px]:flex-[2] max-[1100px]:gap-[3rem]
        ${arabicFont}
      `}
    >
      {/* Category boxes */}
      <div className="flex flex-col gap-[2rem] max-[1100px]:flex-row max-[1100px]:flex-wrap max-[1100px]:gap-[3rem]">
        {content.map((con) => {
          const active = con === selected;
          return (
            <button
              key={con}
              type="button"
              onClick={() => setSelected(active ? "" : con)}
              className={`
                flex items-center justify-center gap-[2rem] w-full cursor-pointer
                py-[3rem] px-[2rem] rounded-[2.5rem]
                text-[3.5rem] max-[1100px]:text-[8rem] max-[900px]:text-[4.6rem] max-[700px]:text-[5rem] max-[400px]:text-[4rem]
                max-[1100px]:flex-[1_1_40%] max-[1100px]:py-[4rem]
                shadow-[0_4px_20px_rgba(0,0,0,0.08)]
                hover:scale-[1.03] duration-300
                ${
                  active
                    ? "bg-[#17324A] text-white font-semibold"
                    : "bg-gradient-to-b from-white to-[#f6f5f1] text-[#003349] hover:bg-[#003349] hover:from-[#003349] hover:to-[#003349] hover:text-white"
                }
              `}
            >
              <CategoryIcon
                name={con}
                className="w-[4rem] h-[4rem] max-[1100px]:w-[8rem] max-[1100px]:h-[8rem] max-[700px]:w-[5rem] max-[700px]:h-[5rem] shrink-0"
              />
              <span className="truncate">{t(con)}</span>
            </button>
          );
        })}
      </div>

      {/* Info box under the categories */}
      <div
        className="
          flex-1 min-h-0 flex flex-col
          bg-white text-[#003349] rounded-[2.5rem]
          p-[3.5rem] max-[1100px]:p-[6rem] max-[700px]:p-[4rem]
          shadow-[0_4px_20px_rgba(0,0,0,0.08)]
        "
      >
        {activeLocation && eta ? (
          <>
            <div className="text-[2.2rem] max-[1100px]:text-[4.4rem] max-[700px]:text-[3.2rem] uppercase tracking-[0.3rem] opacity-70">
              {t(activeLocation.category)}
            </div>
            <h2 className="mt-[1.6rem] font-serif text-[5.2rem] max-[1100px]:text-[9rem] max-[700px]:text-[6.4rem] leading-[1.15] break-words">
              {activeLocation.name}
            </h2>

            <div className="mt-auto flex items-end gap-[4rem] max-[1100px]:gap-[8rem] pt-[3rem]">
              <div>
                <div className="font-serif text-[11rem] max-[1100px]:text-[20rem] max-[700px]:text-[14rem] leading-none font-bold">
                  {eta.approx ? "~" : ""}
                  {etaMinutes(eta)}
                </div>
                <div className="mt-[1rem] text-[2.4rem] max-[1100px]:text-[4.6rem] max-[700px]:text-[3.4rem] opacity-80">
                  {x.minFrom}
                </div>
              </div>
              <div>
                <div className="font-serif text-[7rem] max-[1100px]:text-[13rem] max-[700px]:text-[9rem] leading-none font-bold">
                  {etaKm(eta)}
                </div>
                <div className="mt-[1rem] text-[2.4rem] max-[1100px]:text-[4.6rem] max-[700px]:text-[3.4rem] opacity-80">
                  {x.km}
                </div>
              </div>
            </div>
          </>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-center gap-[1.4rem]">
            <div className="text-[2.4rem] max-[1100px]:text-[4.6rem] max-[700px]:text-[3.4rem] opacity-70">
              {x.driveTime}
            </div>
            <div className="text-[3rem] max-[1100px]:text-[5.6rem] max-[700px]:text-[4rem] opacity-80">
              {selected ? x.pickPlace : x.pickCategory}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}