"use client";
import { useTranslations } from "next-intl";
import { useParams } from "next/navigation";
import { useState } from "react";

export default function InfoComponent({
  src,
  header,
  phrase,
}: {
  src: string;
  header: string;
  phrase?: string;
}) {
  const t = useTranslations("info-component");
  const params = useParams();
  const [isSelected, setIsSelected] = useState(false);
  const arabicFont = params.locale === "ar" ? " AlmaraiFont " : "";

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={() => setIsSelected((pre) => !pre)}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") setIsSelected((pre) => !pre);
      }}
      className={`overflow-hidden flex items-center backdrop-blur-[10px] dark:bg-[#ffffff26] bg-[#ffffff80] relative flex-1 h-full flex-col justify-center border-[0.8rem] dark:border-white border-[#003349] border-none rounded-[2.5rem] duration-200 cursor-pointer select-none`}
    >
      {/* Icon + header (the header is under the icon). They move up when the card opens. */}
      <div className="flex flex-col items-center gap-[2rem] duration-500">
        <img
          src={src}
          alt={header}
          className={`${
            isSelected
              ? "w-[12rem] max-[1100px]:w-[18rem] max-[900px]:w-[12rem] max-[500px]:w-[13rem]"
              : "w-[20rem] max-[1400px]:w-[15rem] max-[900px]:w-[18rem] max-[700px]:w-[30rem]"
          } duration-500`}
        />
        <p
          className={`${
            isSelected
              ? "text-[3.6rem] max-[1100px]:text-[5.4rem] max-[900px]:text-[4rem]"
              : "text-[5rem] max-[1400px]:text-[4rem] max-[900px]:text-[5rem]"
          } font-semibold text-center dark:text-white text-[#1F1F1F] duration-500 ${arabicFont}`}
        >
          {header}
        </p>
      </div>

      {/* The phrase: closed at first, opens under the header when the card is clicked */}
      <div
        className={`grid duration-500 ease-out w-full ${
          isSelected
            ? "grid-rows-[1fr] opacity-100 mt-[2rem]"
            : "grid-rows-[0fr] opacity-0 mt-0"
        }`}
      >
        <div className="overflow-hidden">
          <p
            className={`px-[1rem] max-[1400px]:text-[3rem] max-[900px]:text-[4rem] max-[1100px]:leading-[7rem] text-[2.5rem] max-[3000px]:text-[3rem] font-medium dark:text-white text-[#1F1F1F] leading-[4rem] text-center ${arabicFont}`}
          >
            {t(phrase || "")}
          </p>
        </div>
      </div>
    </div>
  );
}