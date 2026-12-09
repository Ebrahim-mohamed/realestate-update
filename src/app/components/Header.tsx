"use client";
import { useEffect } from "react";
import { useParams, usePathname, useRouter } from "next/navigation";
import LanguageToggleSwitch from "../util/switchLang";
import { ThemeToggle } from "./ToggelMode";
import { MainNavBar } from "./MainNavBar";
import { MainNavBarTab } from "./MainNavBarTab";
import InquiryFormDialog from "./InquiryFormDialog";
import { preloadFramesAfterLoad } from "@/app/[locale]/master-plans-catagory/framePreloader";

export function Header() {
  const navigate = useRouter();
  const params = useParams();
  const path = usePathname();

  // As soon as the website is open, download all the master plan frames in the background
  useEffect(() => {
    preloadFramesAfterLoad();
  }, []);

  function backButton() {
    if (path === "/en" || path === "/ar") window.location.pathname = "";
    else if (path === "/en/location" || path === "/ar/location")
      window.location.pathname = `${params.locale}`;
    else if (path === "/en/details/info" || path === "/ar/details/info")
      window.location.pathname = `${params.locale}/location`;
    else if (path.includes("details"))
      window.location.pathname = `${params.locale}/details/info`;
    else if (path.includes("master-plans-catagory")) {
      window.location.pathname = localStorage.getItem("prePath") || "";
    } else if (path.includes("architecture"))
      window.location.href = `/${params.locale}/master-plans-catagory`;
    else if (path.includes("specific-type") || path.includes("show3d"))
      window.location.pathname = `${params.locale}/master-plans-catagory`;
  }
  return (
    <div
      className="
        flex w-full items-center justify-between
        px-[4rem] rounded-[6rem] mb-[4rem]
        bg-white/60 border border-white/60
        dark:bg-[#001a26]/60 dark:border-white/15
        backdrop-blur-2xl gap-[5rem]
        shadow-[0_8px_30px_rgba(0,0,0,0.25)]
        duration-300
      "
    >
      <div className="   relative max-w-[15%]">
        <div className="flex items-center  justify-between ">
        <div className="max-w-[45%]">

        <img
          src="/assets/etalaLogo_light.png"
          className="w-full block dark:hidden"
          onClick={() => navigate.push(`/${params.locale}/details/info`)}
          />
        <img
          src="/assets/etalaLogo-dark.png"
          className="w-full hidden dark:block"
          onClick={() => navigate.push(`/${params.locale}/details/info`)}
          />
          </div>

          <div  className="max-w-[45%]">
          <img
            src="/assets/elmanara-light.png"
            className="w-full block dark:hidden"
          />
          <img
            src="/assets/elmanara-dark.png"
            className="w-full hidden dark:block"
          />
        </div>
          </div>
        {/* <button
          className={`absolute bottom-5  w-[3.2rem] ${
            params.locale === "en" ? "left-[-8rem]" : "right-[-8rem]"
          }`}
          onClick={backButton}
        >
          {params.locale === "en" ? (
            <div>
              <img
                src="/assets/back_arrow_light.png"
                className="block dark:hidden"
              />
              <img
                src="/assets/back_arrow_dark.png"
                className="hidden dark:block"
              />
            </div>
          ) : (
            <div>
              <img
                src="/assets/back_arrow_light_ar.png"
                className="block dark:hidden"
              />
              <img
                src="/assets/back_arrow_dark_ar.png"
                className="hidden dark:block"
              />
            </div>
          )}
        </button> */}
      </div>
      
          <MainNavBar />
      
      <div className="flex  gap-[6rem] items-center ">
        <div className="flex items-center   gap-[3rem] ">
          <div className="  aspect-square w-[8rem] max-[700px]:w-[15rem] max-[500px]:w-[12rem] rounded-[2.5rem]  flex items-center  justify-center dark:bg-white p-[1rem] bg-[#003349]">
            <ThemeToggle />
          </div>
          <LanguageToggleSwitch />
        </div>
      <div>
        <InquiryFormDialog content="hello" unit="15"/>
        </div>  
      </div>
    </div>
  );
}