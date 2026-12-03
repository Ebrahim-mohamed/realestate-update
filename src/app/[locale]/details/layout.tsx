
export default async function Layout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col py-5 h-full overflow-hidden">
      <div className="flex gap-[4rem] items-center justify-center w-full h-[90%] ">
        {children}
      </div>
      
    </div>
  );
}
