import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { ThemeToggle } from "./ThemeToggle";

interface AuthShellProps {
  title: string;
  subtitle: string;
  children: ReactNode;
}

/** Login and register: the form on a sheet, the brand's ink and deck beside it. */
export function AuthShell({ title, subtitle, children }: AuthShellProps) {
  return (
    <div
      dir="rtl"
      className="flex min-h-screen flex-col bg-ink font-persian lg:flex-row"
    >
      <ThemeToggle className="fixed left-4 top-4 z-20" />

      <aside className="ink-field relative shrink-0 overflow-hidden px-6 pb-14 pt-6 lg:flex lg:w-[44%] lg:flex-col lg:p-12">
        <div className="ink-sheets" aria-hidden="true" />
        <Link to="/" className="relative flex items-center gap-3">
          <span className="h-11 w-11 overflow-hidden rounded-xl bg-white">
            <img
              src="/logo/logo-flow-192.png"
              alt="وکب فلو"
              className="h-full w-full object-contain p-1"
              draggable={false}
            />
          </span>
          <span>
            <span className="block font-display text-lg font-bold">
              وکب فلو
            </span>
            <span className="block text-xs text-ink-muted">
              پلتفرم یادگیری زبان انگلیسی
            </span>
          </span>
        </Link>

        <div
          className="relative hidden flex-1 items-center justify-center lg:flex"
          aria-hidden="true"
        >
          <div className="today-deck today-deck-lg">
            <span className="today-deck-back" />
            <span className="today-deck-mid" />
            <span className="today-deck-top">
              <span className="today-deck-label">واژگان</span>
              <span dir="ltr" className="today-deck-word block font-latin">
                remember
              </span>
              <span className="today-deck-blank">به یاد آوردن</span>
            </span>
          </div>
        </div>
        <p className="relative hidden font-display text-3xl font-black leading-snug lg:block">
          واژگانت را گسترش بده
        </p>
      </aside>

      <main className="relative -mt-7 flex flex-1 items-start justify-center rounded-t-[2rem] bg-background px-5 py-10 text-foreground sm:items-center lg:mt-0 lg:rounded-l-none lg:rounded-r-[2.5rem]">
        <div className="w-full max-w-md animate-fade-in">
          <h1 className="text-3xl font-black">{title}</h1>
          <p className="mb-8 mt-2 text-sm text-muted-foreground">{subtitle}</p>
          {children}
        </div>
      </main>
    </div>
  );
}
