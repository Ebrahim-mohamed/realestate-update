"use client";
import { useEffect, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { useTranslations } from "next-intl";
import { useParams } from "next/navigation";
import InquiryForm from "./InquiryForm";

// The button (same look as your nav tabs) + the glass dialog that opens on click.
// Used by MainNavBarTab:  <InquiryFormDialog content="inquiry-form" />
// You can also pass your own button with `trigger` (used by Send / Inquire about ...).
export default function InquiryFormDialog({
  content,
  unit,
  trigger,
}: {
  content: string; // translation key in "NavBars", e.g. "inquiry-form"
  unit?: string; // optional: the apartment / building the visitor asks about
  trigger?: (open: () => void) => ReactNode; // optional custom button
}) {
  const t = useTranslations("NavBars");
  const params = useParams();
  const isAr = params.locale === "ar";
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  // Button text: your translation if it exists, otherwise "Inquire"
  let label = isAr ? "استفسر" : "Inquire";
  try {
    const raw = t(content);
    if (raw && !raw.includes(content)) label = raw;
  } catch {
    // keep the fallback
  }

  // Escape closes + the page behind does not scroll while the dialog is open
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [open]);

  return (
    <>
      {/* The button: a custom one, or the one of the navbar (same sizes as MainNavBarTab) */}
      {trigger ? (
        trigger(() => setOpen(true))
      ) : (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className={`
            max-[900px]:text-[4.6rem] max-[400px]:text-[4rem] max-[1100px]:text-[8rem] max-[700px]:text-[5rem]
            flex items-center justify-center gap-8 text-[3.5rem] font-semibold
            py-[3rem] px-[5rem] max-[1100px]:px-[8rem]
            rounded-[2.5rem] flex-1 hover:cursor-pointer
            bg-[#17324A] hover:bg-[#003349] text-white
            duration-300 hover:scale-105
            ${isAr ? " AlmaraiFont " : ""}
          `}
        >
          {label}
        </button>
      )}

      {/* The dialog (rendered on <body>, so it is above the header and the map) */}
      {mounted &&
        open &&
        createPortal(
          <div
            className="fixed inset-0 z-[100] flex items-center justify-center p-[3rem] max-[1100px]:p-[4rem]"
            style={{ animation: "inqFade 0.3s ease both" }}
            onMouseDown={(e) => {
              // click on the dark area closes it
              if (e.target === e.currentTarget) setOpen(false);
            }}
          >
            <style>{`
              @keyframes inqFade{from{opacity:0}to{opacity:1}}
              @keyframes inqPop{from{opacity:0;transform:translateY(2rem) scale(.97)}to{opacity:1;transform:none}}
            `}</style>

            {/* dark + blurred background */}
            <div className="absolute inset-0 bg-[#0b1a26]/45 backdrop-blur-md pointer-events-none" />

            <div
              role="dialog"
              aria-modal="true"
              aria-labelledby="inq-title"
              dir={isAr ? "rtl" : "ltr"}
              style={{ animation: "inqPop 0.35s ease both" }}
              className={`
                relative w-[112rem] max-w-full max-h-full overflow-y-auto
                max-[1100px]:w-[190rem]
                p-[5rem] max-[1100px]:p-[8rem] max-[700px]:p-[6rem]
                rounded-[5rem] max-[1100px]:rounded-[9rem]
                bg-[#eceeef]/90 dark:bg-[#1b2a38]/90
                backdrop-blur-2xl backdrop-saturate-150
                border border-white/60 dark:border-white/15
                shadow-[0_20px_80px_rgba(0,0,0,0.35),inset_0_1px_0_rgba(255,255,255,0.8)]
                text-[#003349] dark:text-white
                ${isAr ? " AlmaraiFont " : ""}
              `}
            >
              {/* Title + close */}
              <div className="flex items-start justify-between mb-[4rem] max-[1100px]:mb-[7rem]">
                <h2
                  id="inq-title"
                  className="font-serif text-[8.4rem] max-[1100px]:text-[15rem] max-[700px]:text-[11rem] leading-none"
                >
                  {label}
                </h2>
                <button
                  type="button"
                  aria-label="Close"
                  onClick={() => setOpen(false)}
                  className="
                    shrink-0 flex items-center justify-center rounded-full cursor-pointer
                    w-[8rem] h-[8rem] max-[1100px]:w-[15rem] max-[1100px]:h-[15rem] max-[700px]:w-[11rem] max-[700px]:h-[11rem]
                    bg-white text-[#003349] hover:scale-110 duration-300
                    shadow text-[4rem] max-[1100px]:text-[7.5rem] max-[700px]:text-[5.5rem] leading-none
                  "
                >
                  ×
                </button>
              </div>

              <InquiryForm unit={unit} onClose={() => setOpen(false)} />
            </div>
          </div>,
          document.body
        )}
    </>
  );
}