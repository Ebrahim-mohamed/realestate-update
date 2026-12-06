
"use client";

import { useTranslations } from "next-intl";
import { useParams, usePathname, useRouter } from "next/navigation";
import InquiryFormDialog from "./InquiryFormDialog";
import ShareDialog from "./ShareDialog";
import { useState } from "react";

export function MainNavBarTab({
  newRoute,
  isType = false,
  isSec = false,
  name,
  setSelected,
}: {
  newRoute: string;
  isType?: boolean;
  isSec?: boolean;
  name?: string;
  setSelected?: (name: string) => void;
}) {
  const [hover, setHover] = useState<string>("");

  const t = useTranslations("NavBars");
  const tt = useTranslations("floor");

  const router = useRouter();
  const pathName = usePathname();
  const params = useParams();

  if (newRoute === "inquiry-form") {
    return <InquiryFormDialog content="inquiry-form" />;
  }

  if (newRoute === "share") {
    return <ShareDialog content="share" />;
  }

  const isMasterPlan = newRoute === "master-plan";

  const isActive =
    (isMasterPlan
      ? pathName.includes("master-plans-catagory")
      : pathName.includes(newRoute)) || newRoute === name;

  const handleClick = () => {
    if (isMasterPlan) {
      router.push(`/${params.locale}/master-plans-catagory`);
      return;
    }

    if (!isSec) {
      router.push(
        `/${params.locale}/${
          isType ? "specific-type" : "details"
        }/${newRoute}`
      );
    } else {
      if (name !== newRoute && setSelected) {
        setSelected(newRoute);
        return;
      }

      if (setSelected) setSelected("");
    }
  };

  return (
    <button
      onMouseEnter={() => setHover(newRoute)}
      onMouseLeave={() => setHover("")}
      onClick={handleClick}
      className={`
        max-[900px]:text-[4.6rem]
        hover:cursor-pointer
        hover:bg-[#003349]
        hover:text-white
        duration-300
        hover:scale-105
        max-[400px]:text-[4rem]
        max-[1100px]:text-[8rem]
        max-[700px]:text-[5rem]
        flex items-center justify-center
        gap-8
        text-[3.5rem]
        ${
          isSec
            ? "py-[3rem] w-full rounded-[2.5rem]"
            : "py-[3rem]"
        }
        rounded-[2.5rem]
        flex-1
        ${
          isActive
            ? `${
                isSec ? "text-white" : "dark:text-white"
              } bg-[#17324A] rounded-[2.5rem] text-white`
            : `${
                isSec ? "text-white" : "dark:text-white"
              } text-[#003349]`
        }
      `}
    >
      {!isSec && (
        <div>
          <img
            src={`/assets/navBar-icons/${newRoute}.svg`}
            className="w-[4rem] h-[4rem] hidden dark:block"
            alt=""
          />

          <img
            src={`/assets/navBar-icons/${newRoute}-black.svg`}
            className="w-[4rem] h-[4rem] dark:hidden block"
            alt=""
          />
        </div>
      )}

      {newRoute === "floor-plans" && isType
        ? tt(newRoute)
        : t(newRoute)}
    </button>
  );
}
