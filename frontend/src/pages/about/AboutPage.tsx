import { Mail, Github, Send } from "lucide-react";
import { useRef, useState } from "react";
import { isNative } from "../../lib/platform";
import { SUBSCRIPTION_POLICY } from "../../config/subscription";
import { DeveloperAccessSheet } from "../../components/subscription/DeveloperAccessSheet";

// «درباره سازنده» — a quiet, unobtrusive page. Reached from the faint footer
// link; intentionally minimal so it never competes with the app itself.
export function AboutPage() {
  const [developerOpen, setDeveloperOpen] = useState(false);
  const taps = useRef({ count: 0, lastAt: 0 });
  function tapTitle() {
    if (!isNative()) return;
    const now = performance.now();
    taps.current.count =
      now - taps.current.lastAt > SUBSCRIPTION_POLICY.developerTapTimeoutMs
        ? 1
        : taps.current.count + 1;
    taps.current.lastAt = now;
    if (taps.current.count >= SUBSCRIPTION_POLICY.developerTapCount) {
      taps.current.count = 0;
      setDeveloperOpen(true);
    }
  }
  return (
    <div dir="rtl" className="mx-auto max-w-xl py-2 font-persian sm:py-8">
      <div className="surface flex flex-col items-center rounded-3xl px-5 py-10 text-center sm:px-10">
        <p className="text-sm text-muted-foreground">درباره‌ی سازنده</p>
        <h1
          className="mt-1 text-4xl font-black text-foreground"
          onClick={tapTitle}
        >
          وکب فلو
        </h1>

        <div className="mt-6 space-y-4 text-[15px] leading-8 text-muted-foreground">
          <p>
            سال‌ها به‌عنوان یک زبان‌آموز دنبال یک سیستم ساده و پیوسته برای مرور
            واژه بودم؛ چیزی که نگذارد کلمه‌ها فراموش شوند و هر روز کمی جلوتر
            ببرد.
          </p>
          <p>
            وقتی چنین ابزاری آن‌طور که می‌خواستم پیدا نکردم، تصمیم گرفتم خودم
            بسازمش. وکب فلو حاصل همان تجربه است: یک همراه کوچک و آفلاین برای
            مرور روزمره‌ی واژه‌ها، با تکرار فاصله‌دار و تمرکز بر ماندگاری
            بلندمدت در حافظه.
          </p>
          <p>امیدوارم برای تو هم به‌اندازه‌ی من مفید باشد.</p>
        </div>

        {/* Maker's name — kept intentionally faint, just above the contact links. */}
        <div className="mt-12 flex flex-col items-center gap-1">
          <span className="h-px w-8 bg-border" aria-hidden="true" />
          <p className="pt-2 text-sm font-bold text-foreground">
            ساخته‌ی علی قاسمی
          </p>
        </div>

        <div
          dir="ltr"
          className="mt-4 flex flex-wrap items-center justify-center gap-2 text-sm"
        >
          <a
            href="mailto:ali.gha3mi75@gmail.com"
            className="inline-flex min-h-11 items-center gap-2 rounded-full bg-muted px-4 text-foreground transition-colors hover:bg-accent hover:text-accent-foreground"
          >
            <Mail className="h-3.5 w-3.5" />
            ali.gha3mi75@gmail.com
          </a>
          <a
            href="https://github.com/alig4t"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 items-center gap-2 rounded-full bg-muted px-4 text-foreground transition-colors hover:bg-accent hover:text-accent-foreground"
          >
            <Github className="h-3.5 w-3.5" />
            alig4t
          </a>
        </div>
        <a
          dir="ltr"
          href="https://t.me/AliGhasemi_dev"
          target="_blank"
          rel="noopener noreferrer"
          className="mt-2 text-sm inline-flex min-h-11 items-center gap-2 rounded-full bg-muted px-4 text-foreground transition-colors hover:bg-accent hover:text-accent-foreground"
        >
          <Send className="h-3.5 w-3.5" />
          @AliGhasemi_dev
        </a>
      </div>
      {isNative() && (
        <DeveloperAccessSheet
          open={developerOpen}
          onOpenChange={setDeveloperOpen}
        />
      )}
    </div>
  );
}
