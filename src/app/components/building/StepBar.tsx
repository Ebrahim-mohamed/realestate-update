"use client";

const STEPS = {
  en: ["Compound", "Building", "Floor", "Apartment", "360°"],
  ar: ["المجمع", "المبنى", "الدور", "الشقة", "360°"],
};

// The progress pill at the top: Compound > Building > Floor > Apartment > 360°
// current = 1..5 (the step the visitor is on)
// onStep(n) is called when the visitor clicks a step he already passed (works like the back arrow)
export default function StepBar({
  current,
  isAr,
  onStep,
}: {
  current: number;
  isAr: boolean;
  onStep?: (step: number) => void;
}) {
  const labels = isAr ? STEPS.ar : STEPS.en;
  return (
    <div
      className={`
        absolute z-40 left-1/2 -translate-x-1/2 top-[26rem] max-[1100px]:top-[30rem]
        flex items-center gap-[1.6rem] max-[1100px]:gap-[3rem]
        px-[2rem] py-[1.2rem] max-[1100px]:px-[4rem] max-[1100px]:py-[2.4rem]
        rounded-full bg-white/80 backdrop-blur-xl backdrop-saturate-150
        border border-white/70 shadow-[0_8px_30px_rgba(0,0,0,0.2)]
        ${isAr ? " AlmaraiFont " : ""}
      `}
    >
      {labels.map((label, i) => {
        const n = i + 1;
        const done = n < current;
        const now = n === current;
        const clickable = done && !!onStep; // only the steps already passed can be clicked
        return (
          <div key={label} className="flex items-center gap-[1.6rem] max-[1100px]:gap-[3rem]">
            {i > 0 && (
              <span className="w-[3rem] h-[0.2rem] max-[1100px]:w-[6rem] bg-[#003349]/20" />
            )}
            <button
              type="button"
              disabled={!clickable}
              onClick={() => clickable && onStep!(n)}
              aria-current={now ? "step" : undefined}
              className={`
                flex items-center gap-[1.2rem] max-[1100px]:gap-[2.4rem] rounded-full duration-300
                ${clickable ? "cursor-pointer hover:bg-[#003349]/10 hover:scale-105" : "cursor-default"}
                ${now ? "bg-[#17324A] text-white ps-[0.8rem] pe-[2.2rem] py-[0.8rem] max-[1100px]:pe-[4rem] max-[1100px]:ps-[1.4rem] max-[1100px]:py-[1.4rem]" : "text-[#003349]/70"}
                ${clickable ? "pe-[1.6rem]" : ""}
              `}
            >
              <span
                className={`
                  flex items-center justify-center rounded-full font-semibold shrink-0
                  w-[4.4rem] h-[4.4rem] text-[2.2rem]
                  max-[1100px]:w-[8rem] max-[1100px]:h-[8rem] max-[1100px]:text-[4.2rem]
                  max-[700px]:w-[6rem] max-[700px]:h-[6rem] max-[700px]:text-[3rem]
                  ${
                    done
                      ? "bg-[#6f9a6a] text-white"
                      : now
                      ? "bg-white text-[#17324A]"
                      : "bg-[#003349]/10 text-[#003349]/70"
                  }
                `}
              >
                {done ? "✓" : n}
              </span>
              {/* on small screens only the current step keeps its name */}
              <span
                className={`text-[2.4rem] max-[1100px]:text-[4.4rem] max-[700px]:text-[3.2rem] ${
                  now ? "font-semibold" : "max-[1100px]:hidden"
                }`}
              >
                {label}
              </span>
            </button>
          </div>
        );
      })}
    </div>
  );
}