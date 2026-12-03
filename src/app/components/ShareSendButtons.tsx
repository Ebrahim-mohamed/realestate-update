"use client";
import { useEffect, useRef, useState } from "react";
import { useParams } from "next/navigation";
import InquiryFormDialog from "./InquiryFormDialog";

const TEXT = {
  en: { share: "Share", send: "Send", copied: "Link copied" },
  ar: { share: "مشاركة", send: "إرسال", copied: "تم نسخ الرابط" },
};

// "Share" (shares / copies the link of the page) and "Send" (opens the inquiry form).
// Used in the types bar, the building bar and the apartment page.
export function ShareSendButtons({
  unit,
  className = "",
}: {
  unit?: string; // optional: the apartment the visitor asks about
  className?: string;
}) {
  const params = useParams();
  const isAr = params.locale === "ar";
  const x = isAr ? TEXT.ar : TEXT.en;
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    []
  );

  const share = async () => {
    const url = window.location.href;
    try {
      if (navigator.share) {
        await navigator.share({ title: document.title, url });
        return;
      }
    } catch {
      return; // the visitor closed the share sheet
    }
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      if (timer.current) clearTimeout(timer.current);
      timer.current = setTimeout(() => setCopied(false), 2000);
    } catch {
      // clipboard blocked
    }
  };

  const btn = `
    flex items-center justify-center gap-[1.4rem] cursor-pointer whitespace-nowrap
    bg-white/85 hover:bg-white text-[#003349] font-medium
    border border-[#003349]/10 shadow-[0_4px_16px_rgba(0,0,0,0.08)]
    rounded-[2.4rem] px-[3rem] py-[2rem]
    text-[2.6rem]
    max-[1100px]:rounded-[4rem] max-[1100px]:px-[6rem] max-[1100px]:py-[4rem] max-[1100px]:text-[5rem]
    max-[700px]:px-[4rem] max-[700px]:py-[3rem] max-[700px]:text-[3.6rem]
    hover:scale-105 duration-300
    ${isAr ? " AlmaraiFont " : ""}
  `;
  const icon =
    "w-[3rem] h-[3rem] max-[1100px]:w-[6rem] max-[1100px]:h-[6rem] max-[700px]:w-[4rem] max-[700px]:h-[4rem]";

  return (
    <div className={`flex items-center gap-[2rem] max-[1100px]:gap-[4rem] ${className}`}>
      <button type="button" onClick={share} className={btn}>
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={icon}
          aria-hidden
        >
          <circle cx="18" cy="5" r="2.6" />
          <circle cx="6" cy="12" r="2.6" />
          <circle cx="18" cy="19" r="2.6" />
          <path d="M8.3 10.7l7.4-4.4M8.3 13.3l7.4 4.4" />
        </svg>
        {copied ? x.copied : x.share}
      </button>

      <InquiryFormDialog
        content="inquiry-form"
        unit={unit}
        trigger={(open) => (
          <button type="button" onClick={open} className={btn}>
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              className={icon}
              aria-hidden
            >
              <path d="M21 3L3 10.5l7 3 3 7z" />
              <path d="M10 13.5L21 3" />
            </svg>
            {x.send}
          </button>
        )}
      />
    </div>
  );
}