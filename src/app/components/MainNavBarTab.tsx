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
  if (newRoute === "master-plan") {

    return <button
      onMouseEnter={() => setHover(newRoute)}
      onMouseLeave={() => setHover("")}
      className={`   hover:cursor-pointer
           hover:bg-[#003349] 
          duration-300 hover:scale-105   max-[900px]:text-[4.6rem] w-full max-[400px]:text-[4rem]  max-[1100px]:text-[8rem]  max-[700px]:text-[5rem] flex items-center justify-center gap-8 text-[3.5rem] w-full  ${
        isSec ? " py-[5rem] w-full rounded-[2.5rem] " : " py-[6rem] "
      }  rounded-[1rem] rounded-[2.5rem]         flex-1  hover:cursor-pointer ${
        pathName.includes(newRoute) || newRoute === name
          ? "dark:text-white text-[#003349] bg-[#17324A] rounded-[2.5rem] p-[1rem] "
          : "dark:text-white text-[#003349] "
      }`}
      onClick={() => {
          router.push(
            `/${params.locale}/master-plans-catagory`
          );
      }}
    >
      {!isSec && (
        <div>
          <img
            src={
              pathName.includes(newRoute) || hover === newRoute
                ? `/assets/navBar-icons/${newRoute}.svg`
                : `/assets/navBar-icons/${newRoute}.svg`
            }
            className="w-[4rem] h-[4rem] hidden dark:block"
          />
          <img
            src={
              pathName.includes(newRoute) || hover === newRoute
                ? `/assets/navBar-icons/${newRoute}-black.svg`
                : `/assets/navBar-icons/${newRoute}-black.svg`
            }
            className="w-[4rem] h-[4rem] dark:hidden block"
          />
        </div>
      )}
      {t(`${newRoute}`)}
    </button>

  }
  return (
    <button
      onMouseEnter={() => setHover(newRoute)}
      onMouseLeave={() => setHover("")}
      className={`     max-[900px]:text-[4.6rem] hover:cursor-pointer
           hover:bg-[#003349] 
          duration-300 hover:scale-105 max-[400px]:text-[4rem]  max-[1100px]:text-[8rem]  max-[700px]:text-[5rem] flex items-center justify-center gap-8 text-[3.5rem]   ${
        isSec ? " py-[3rem] w-full rounded-[2.5rem]" : " py-[3rem]  "
      }  rounded-[1rem] rounded-[2.5rem]         flex-1    hover:cursor-pointer ${
        pathName.includes(newRoute) || newRoute === name
          ? `${isSec?" min-[1100px]:dark:text-white ":" dark:text-white "} bg-[#17324A] rounded-[2.5rem]  text-[#003349] `
          : `${isSec?" min-[1100px]:dark:text-white  ":" dark:text-white "} text-[#003349]  `
      }`}
      onClick={() => {
        if (!isSec)
          router.push(
            `/${params.locale}/${
              isType ? "specific-type" : "details"
            }/${newRoute}`
          );
        else {
          if (name !== newRoute && setSelected) {
            setSelected(newRoute);
            return;
          }
          if (setSelected) setSelected("");
        }
      }}
    >
      {!isSec && (
        <div>
          <img
            src={
              pathName.includes(newRoute) || hover === newRoute
                ? `/assets/navBar-icons/${newRoute}.svg`
                : `/assets/navBar-icons/${newRoute}.svg`
            }
            className="w-[4rem] h-[4rem] hidden dark:block"
          />
          <img
            src={
              pathName.includes(newRoute) || hover === newRoute
                ? `/assets/navBar-icons/${newRoute}-black.svg`
                : `/assets/navBar-icons/${newRoute}-black.svg`
            }
            className="w-[4rem] h-[4rem] dark:hidden block"
          />
        </div>
      )}
      {newRoute === "floor-plans" && isType
        ? tt(`${newRoute}`)
        : t(`${newRoute}`)}
    </button>
  );
}
