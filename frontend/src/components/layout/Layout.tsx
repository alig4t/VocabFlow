import { useLayoutEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import { Navbar } from "./Navbar";
import { Sidebar } from "./Sidebar";
import { BottomNav } from "./BottomNav";
import { SCROLL_CONTAINER_ID } from "@/lib/scroll";
import { cn } from "@/lib/utils";
import { PremiumGate } from "../subscription/PremiumGate";

interface LayoutProps {
  children: React.ReactNode;
}

export function Layout({ children }: LayoutProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { pathname } = useLocation();
  const mainRef = useRef<HTMLElement>(null);

  /*
    On the dashboard the navbar merges into the hero band: it renders INSIDE
    <main> as its first child, transparent, with the hero's full-bleed
    ink field sliding up behind it (`.page-bleed-under-nav`). Moving it inside
    the scroll container is what makes the merge possible — a negative-margin
    hero inside main could never paint under a bar outside it. Everywhere else
    the solid navbar sits above <main> as before.
  */
  const mergedHeroNav = pathname === "/dashboard";

  // Every route renders its own <Layout>, but React reconciles them into the
  // same element, so <main> survives navigation with its scrollTop intact and
  // the new page opens wherever the previous one was left. Reset before paint
  // so there's no visible jump. Search-param-only changes (filters, paging)
  // are deliberately excluded — those pages scroll themselves.
  useLayoutEffect(() => {
    const reset = () => {
      if (mainRef.current) mainRef.current.scrollTop = 0;
      // Some WebView/landing cases scroll the document instead of <main>.
      if (window.scrollY) window.scrollTo(0, 0);
    };
    reset();
    // A page whose content lands after this commit (cached query data, images,
    // fonts) can leave the box scrolled, so reset once more on the next frame.
    const raf = requestAnimationFrame(reset);
    return () => cancelAnimationFrame(raf);
  }, [pathname]);

  return (
    <div
      dir="rtl"
      className="flex h-[100dvh] overflow-hidden bg-background text-foreground lg:bg-ink"
    >
      {/* Mobile overlay — z-30 sits above the BottomNav (z-20) so the dimmed
          backdrop covers it too, but still under the sidebar panel itself. */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/50 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      {/* Main area — on desktop a sheet with rounded shoulders against the ink
          sidebar; the dashboard's own ink hero runs flush into it instead. */}
      <div
        className={cn(
          "flex min-w-0 flex-1 flex-col overflow-hidden bg-background",
          !mergedHeroNav && "lg:rounded-r-[2rem]",
        )}
      >
        {!mergedHeroNav && <Navbar onMenuClick={() => setSidebarOpen(true)} />}

        <main
          id={SCROLL_CONTAINER_ID}
          ref={mainRef}
          className="flex-1 transform-gpu overflow-y-auto px-2 py-4 [backface-visibility:hidden] [overflow-anchor:none] max-lg:pb-[calc(6rem+var(--safe-bottom))] sm:p-4 md:p-6 lg:p-8"
        >
          {mergedHeroNav && (
            <Navbar hero onMenuClick={() => setSidebarOpen(true)} />
          )}
          <PremiumGate>{children}</PremiumGate>
        </main>
      </div>

      {/* نوار ناوبری پایین موبایل */}
      <BottomNav />
    </div>
  );
}
