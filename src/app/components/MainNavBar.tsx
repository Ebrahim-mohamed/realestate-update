import { MainNavBarTab } from "./MainNavBarTab";

export function MainNavBar() {
  return (
    
      <div className="flex items-center flex-wrap flex-1 py-[2rem] gap-[2rem] w-[80%] justify-center">
        <MainNavBarTab newRoute="info" />
        <MainNavBarTab newRoute="location" />
        <MainNavBarTab newRoute="facilities" />
        <MainNavBarTab newRoute="gallery" />
        <MainNavBarTab newRoute="master-plan" />
        <MainNavBarTab newRoute="floor-plans" />
      </div>
    
  );
}
