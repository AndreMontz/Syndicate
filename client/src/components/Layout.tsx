import { ReactNode } from "react";
import TopBar from "./TopBar";
import SideNav from "./SideNav";
import RightPanel from "./RightPanel";
import Footer from "./Footer";

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen flex flex-col">
      <TopBar />
      <div className="flex-1 grid grid-cols-1 md:grid-cols-[200px_1fr_280px] gap-3 p-3">
        <aside className="hidden md:block">
          <SideNav />
        </aside>
        <main className="panel min-h-[60vh] p-4 relative overflow-hidden">
          <div className="absolute inset-0 scanline-bg opacity-50 pointer-events-none" />
          <div className="relative z-10">{children}</div>
        </main>
        <aside className="hidden lg:block">
          <RightPanel />
        </aside>
      </div>
      <div className="md:hidden px-3">
        <SideNav />
      </div>
      <Footer />
    </div>
  );
}
