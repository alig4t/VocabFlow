import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  BarChart3,
  BookOpen,
  Brain,
  CalendarCheck,
  Check,
  Layers,
  Repeat,
  Star,
  Target,
  Users,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { SampleDeck } from "@/components/landing/SampleDeck";
import { ThemeToggle } from "@/components/layout/ThemeToggle";
import { useAuthStore } from "@/store/authStore";
import { cn } from "@/lib/utils";

const NAV_LINKS = [
  ["#pillars", "مسیرها"],
  ["#library", "کتابخانه"],
  ["#features", "ویژگی‌ها"],
  ["#how", "نحوه کار"],
] as const;

const LIBRARY = [
  { src: "/books/4000-v1.webp", label: "4000 Essential Words 1" },
  {
    src: "/books/oxford-word-skills-basic.webp",
    label: "Oxford Word Skills Basic",
  },
  {
    src: "/books/english-phrasal-verbs-in-use.png",
    label: "English Phrasal Verbs in Use",
  },
  { src: "/books/4000-v2.webp", label: "4000 Essential Words 2" },
  { src: "/books/1000-collocation.png", label: "1000 English Collocations" },
  {
    src: "/books/Essentaial-words-for-the-ielts.png",
    label: "Essential Words for the IELTS",
  },
  { src: "/books/4000-v3.webp", label: "4000 Essential Words 3" },
  {
    src: "/books/oxford-word-skills-intermediate.webp",
    label: "Oxford Word Skills Intermediate",
  },
  { src: "/books/street-talk.png", label: "Street Talk" },
  { src: "/books/4000-v4.webp", label: "4000 Essential Words 4" },
  {
    src: "/books/Essentaial-words-for-the-toefl.png",
    label: "Essential Words for the TOEFL",
  },
  {
    src: "/books/oxford-word-skills-advanced.webp",
    label: "Oxford Word Skills Advanced",
  },
  { src: "/books/4000-v5.webp", label: "4000 Essential Words 5" },
  {
    src: "/books/Essentaial-words-for-the-GRE-1.png",
    label: "Essential Words for the GRE",
  },
  { src: "/books/4000-v6.webp", label: "4000 Essential Words 6" },
];

// Three tracks, three sheets: gold, ink and paper.
const PILLARS = [
  {
    tag: "واژگان",
    desc: "هزاران واژه پرکاربرد با تلفظ، معنی، مترادف و مثال — از پایه تا آزمون‌های IELTS و TOEFL.",
    eng: "elegant",
    per: "شیک، ظریف",
    surface: "bg-primary text-primary-foreground",
    rule: "border-primary-foreground/25",
  },
  {
    tag: "افعال عبارتی",
    desc: "ترکیب فعل با حرف اضافه که معنی تازه می‌سازد — با الگو، مثال و ترجمه روان فارسی.",
    eng: "give up",
    per: "تسلیم شدن، دست کشیدن",
    surface: "bg-ink text-ink-foreground dark:bg-ink-raised",
    rule: "border-ink-foreground/25",
  },
  {
    tag: "باهم‌آیی‌ها",
    desc: "کلماتی که همیشه با هم می‌آیند و انگلیسی شما را طبیعی می‌کنند — بیش از ۱۰۰۰ ترکیب رایج.",
    eng: "make a decision",
    per: "تصمیم گرفتن",
    surface: "surface text-foreground",
    rule: "border-border",
  },
];

const FEATURES = [
  {
    icon: Layers,
    title: "فلش‌کارت دو طرفه",
    desc: "انگلیسی به فارسی یا فارسی به انگلیسی — حالت مرور را خودتان انتخاب کنید.",
  },
  {
    icon: Repeat,
    title: "مرور فاصله‌دار",
    desc: "صف مرور هوشمند، واژگان را دقیقاً زمانی که در آستانه فراموشی هستند برمی‌گرداند.",
  },
  {
    icon: Target,
    title: "فیلتر هوشمند",
    desc: "فقط واژه‌هایی که هنوز یاد نگرفته‌اید را با تمرکز بیشتر مرور کنید.",
  },
  {
    icon: BookOpen,
    title: "مثال‌های واقعی",
    desc: "هر واژه، عبارت و باهم‌آیی با جمله مثال انگلیسی و ترجمه فارسی همراه است.",
  },
  {
    icon: Brain,
    title: "مترادف و متضاد",
    desc: "برای هر واژه، هم‌معنی‌ها و متضادها را ببینید و دایره واژگان را گسترش دهید.",
  },
  {
    icon: BarChart3,
    title: "داشبورد پیشرفت",
    desc: "نوار پیشرفت هر کتاب، آمار روزانه و درصد تسلط شما همیشه پیش چشم است.",
  },
  {
    icon: CalendarCheck,
    title: "نقشه فعالیت",
    desc: "مثل گیت‌هاب، روزهای مطالعه‌تان را ببینید و رشته یادگیری‌تان را حفظ کنید.",
  },
  {
    icon: Users,
    title: "حساب مستقل",
    desc: "پیشرفت، آمار و کتاب‌های هر کاربر کاملاً جدا و شخصی نگه‌داری می‌شود.",
  },
];

const STEPS = [
  {
    num: "۱",
    title: "ثبت‌نام رایگان",
    desc: "در چند ثانیه حساب بسازید. هیچ پرداختی لازم نیست.",
  },
  {
    num: "۲",
    title: "کتاب‌ها را انتخاب کنید",
    desc: "از میان واژه‌ها، افعال عبارتی و باهم‌آیی‌ها، مسیر خود را بچینید.",
  },
  {
    num: "۳",
    title: "هر روز مرور کنید",
    desc: "چند دقیقه در روز مرور کنید و پیشرفت واقعی‌تان را در داشبورد ببینید.",
  },
];

const TESTIMONIALS = [
  {
    name: "نیلوفر احمدی",
    role: "دانشجوی کارشناسی ارشد",
    text: "بهترین روش برای یادگیری واژه‌های تخصصی. با این پلتفرم ظرف سه ماه واژگانم دو برابر شد.",
  },
  {
    name: "رضا مرادی",
    role: "مترجم حرفه‌ای",
    text: "بخش افعال عبارتی و باهم‌آیی‌ها فوق‌العاده‌ست؛ حالا انگلیسی‌ام خیلی طبیعی‌تر شده.",
  },
  {
    name: "سارا کریمی",
    role: "زبان‌آموز آیلتس",
    text: "نوار پیشرفت و فیلتر «هنوز یاد نگرفتم» کمکم کرد دقیقاً روی نقاط ضعفم تمرکز کنم.",
  },
];

// Sample numbers for the dashboard preview, laid out like the real one.
const PREVIEW_BOOKS = [
  { title: "4000 Essential Words 3", pct: 78 },
  { title: "English Phrasal Verbs in Use", pct: 45 },
  { title: "1000 English Collocations", pct: 26 },
];

const fa = (value: number) => value.toLocaleString("fa-IR");

/** White chip: the logo files have no transparency. */
function LogoMark({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "block shrink-0 overflow-hidden rounded-xl bg-white",
        className,
      )}
    >
      <img
        src="/logo/logo-flow-192.png"
        alt="وکب فلو"
        className="h-full w-full object-contain p-1"
        draggable={false}
      />
    </span>
  );
}

function SectionTitle({
  children,
  lead,
  className,
}: {
  children: ReactNode;
  lead?: string;
  className?: string;
}) {
  return (
    <div className={cn("max-w-2xl", className)}>
      <h2 className="flex items-start gap-4 text-3xl font-black leading-snug sm:text-[2.5rem]">
        <span
          className="sheet-mark ms-1.5 mt-3 scale-125 sm:mt-5 sm:scale-150"
          aria-hidden="true"
        />
        <span>{children}</span>
      </h2>
      {lead && (
        <p className="mt-4 text-base leading-loose text-muted-foreground">
          {lead}
        </p>
      )}
    </div>
  );
}

/** Loops for as long as it is on screen; the second copy is only filler. */
function CoverMarquee() {
  return (
    <div dir="ltr" className="marquee-mask overflow-hidden py-8">
      <div className="marquee-track flex">
        {[0, 1].map((copy) => (
          <ul
            key={copy}
            aria-hidden={copy === 1}
            className="flex shrink-0 gap-7 pr-7"
          >
            {LIBRARY.map((book, i) => (
              <li key={book.src} className="group shrink-0">
                <img
                  src={book.src}
                  alt={copy === 0 ? book.label : ""}
                  loading="lazy"
                  draggable={false}
                  className={cn(
                    "book-cover h-52 w-36 bg-muted object-cover sm:h-64 sm:w-44",
                    i % 2 === 1 && "book-cover-alt",
                  )}
                />
              </li>
            ))}
          </ul>
        ))}
      </div>
    </div>
  );
}

export default function LandingPage() {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);

  return (
    <div
      dir="rtl"
      className="min-h-screen overflow-x-hidden bg-background font-persian text-foreground"
    >
      {/* ── Hero: the sidebar's ink and the dashboard's deck ── */}
      <div className="ink-field relative">
        <div className="ink-sheets" aria-hidden="true" />

        <nav
          aria-label="ناوبری اصلی"
          className="relative z-10 mx-auto flex h-20 max-w-7xl items-center justify-between gap-4 px-5 sm:px-8"
        >
          <Link to="/" className="flex items-center gap-3">
            <LogoMark className="h-10 w-10" />
            <span className="font-display text-lg font-bold">وکب فلو</span>
          </Link>

          <div className="hidden items-center gap-8 text-sm text-ink-muted md:flex">
            {NAV_LINKS.map(([href, label]) => (
              <a
                key={href}
                href={href}
                className="transition-colors hover:text-ink-foreground"
              >
                {label}
              </a>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <ThemeToggle className="border-transparent !bg-ink-raised !text-ink-muted hover:!text-ink-foreground" />
            {isAuthenticated ? (
              <Button asChild>
                <Link to="/dashboard">
                  ورود به پنل
                  <ArrowLeft aria-hidden="true" />
                </Link>
              </Button>
            ) : (
              <>
                <Link
                  to="/login"
                  className="hidden px-3 py-2 text-sm text-ink-muted transition-colors hover:text-ink-foreground sm:block"
                >
                  ورود
                </Link>
                <Button asChild>
                  <Link to="/register">شروع رایگان</Link>
                </Button>
              </>
            )}
          </div>
        </nav>

        <header className="relative z-[1] mx-auto grid max-w-7xl items-center gap-14 px-5 pb-28 pt-8 sm:px-8 lg:min-h-[min(46rem,calc(100vh-5rem))] lg:grid-cols-[1.15fr_1fr] lg:gap-8 lg:pb-32">
          <div>
            <h1 className="text-4xl font-black min-[360px]:text-[2.75rem] leading-[1.35] sm:text-6xl sm:leading-[1.3] lg:text-[3.5rem] lg:leading-[1.35] xl:text-[4rem]">
              واژه‌ها را{" "}
              <span className="whitespace-nowrap text-[hsl(var(--ink-accent))]">
                عمیق یاد بگیر،
              </span>{" "}
              <span className="block">نه فقط حفظ کن.</span>
            </h1>
            <p className="mt-6 max-w-lg text-base leading-loose text-ink-muted sm:text-lg sm:leading-loose">
              واژه‌ها، افعال عبارتی و باهم‌آیی‌ها را با فلش‌کارت دوطرفه،
              مثال‌های واقعی و داشبورد پیشرفت شخصی مرور کنید — همه در یک پلتفرم
              فارسی.
            </p>

            <div className="mt-9 flex flex-wrap items-center gap-3">
              <Button
                asChild
                className="h-14 flex-1 rounded-2xl px-5 text-base sm:flex-none sm:px-7"
              >
                <Link to="/register">
                  همین حالا شروع کن
                  <ArrowLeft aria-hidden="true" />
                </Link>
              </Button>
              <Button
                asChild
                variant="ghost"
                className="h-14 flex-1 rounded-2xl bg-ink-raised px-5 sm:flex-none sm:px-7 text-base text-ink-foreground hover:bg-ink-line hover:text-ink-foreground"
              >
                <Link to="/login">ورود به حساب</Link>
              </Button>
            </div>

            <dl className="mt-12 flex flex-wrap gap-x-10 gap-y-4">
              {[
                ["۲۰٬۰۰۰+", "واژه و عبارت"],
                ["۱۳+", "کتاب مرجع"],
                ["۳", "مسیر یادگیری"],
              ].map(([value, label]) => (
                <div key={label} className="flex flex-col">
                  <dt className="order-2 text-sm text-ink-muted">{label}</dt>
                  <dd className="font-display text-3xl font-bold">{value}</dd>
                </div>
              ))}
            </dl>
          </div>

          <SampleDeck />
        </header>
        <div className="dashboard-hero-lip" aria-hidden="true" />
      </div>

      <main>
        {/* ── Three tracks ── */}
        <section
          id="pillars"
          className="mx-auto max-w-7xl scroll-mt-8 px-5 py-20 sm:px-8 sm:py-28"
        >
          <SectionTitle lead="زبان طبیعی فقط واژه نیست. وکب فلو سه لایه کلیدی زبان را به شما می‌آموزد تا انگلیسی شما روان و واقعی شود.">
            فراتر از حفظ کردن واژه
          </SectionTitle>

          <div className="mt-12 grid gap-5 md:grid-cols-3">
            {PILLARS.map((p) => (
              <article
                key={p.tag}
                className={cn(
                  "flex flex-col justify-between gap-12 rounded-[2rem] p-7 sm:p-8",
                  p.surface,
                )}
              >
                <div>
                  <h3 className="text-2xl font-black">{p.tag}</h3>
                  <p className="mt-3 text-sm leading-loose opacity-85">
                    {p.desc}
                  </p>
                </div>
                <div className={cn("border-t-2 border-dashed pt-5", p.rule)}>
                  <p
                    dir="ltr"
                    className="text-right font-latin text-3xl font-bold leading-tight lg:text-4xl"
                  >
                    {p.eng}
                  </p>
                  <p className="mt-2 text-sm opacity-85">{p.per}</p>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* ── Library ── */}
        <section id="library" className="scroll-mt-8 pb-20 sm:pb-28">
          <div className="mx-auto flex max-w-7xl flex-wrap items-end justify-between gap-6 px-5 sm:px-8">
            <SectionTitle lead="از ۴۰۰۰ واژه ضروری و Oxford Word Skills تا افعال عبارتی، باهم‌آیی‌ها و واژگان تخصصی آزمون‌ها — همه به‌صورت فلش‌کارت آماده مرور.">
              معتبرترین منابع واژگان، یک‌جا
            </SectionTitle>
            <Button asChild variant="outline" size="lg">
              <Link to="/register">
                کاوش کل کتابخانه
                <ArrowLeft aria-hidden="true" />
              </Link>
            </Button>
          </div>
          <div className="mt-6">
            <CoverMarquee />
          </div>
        </section>

        {/* ── Two directions ── */}
        <section className="mx-auto max-w-7xl px-5 pb-20 sm:px-8 sm:pb-28">
          <SectionTitle>دو جهت یادگیری، در یک فلش‌کارت</SectionTitle>
          <div className="mt-12 grid gap-5 md:grid-cols-2">
            {[
              {
                title: "انگلیسی به فارسی",
                desc: "کلمه انگلیسی نشان داده می‌شود؛ معنی فارسی را حدس بزنید، سپس نمایان کنید.",
                word: "afraid",
                latin: true,
                ask: "معنی را می‌دانید؟",
              },
              {
                title: "فارسی به انگلیسی",
                desc: "معنی فارسی نشان داده می‌شود؛ کلمه انگلیسی معادل را به خاطر بیاورید.",
                word: "ترسیده",
                latin: false,
                ask: "کلمه انگلیسی چیست؟",
              },
            ].map((mode) => (
              <article
                key={mode.title}
                className="surface grid items-center gap-7 rounded-[2rem] p-7 sm:grid-cols-[1fr_auto] sm:p-9"
              >
                <div>
                  <h3 className="text-2xl font-black">{mode.title}</h3>
                  <p className="mt-3 text-sm leading-loose text-muted-foreground">
                    {mode.desc}
                  </p>
                </div>
                <div
                  className={cn(
                    "flex h-44 w-full flex-col items-center justify-between rounded-3xl p-5 sm:w-52",
                    mode.latin
                      ? "bg-primary text-primary-foreground sm:rotate-3"
                      : "bg-accent text-accent-foreground sm:-rotate-3",
                  )}
                >
                  <span />
                  <span
                    dir={mode.latin ? "ltr" : "rtl"}
                    className={cn(
                      "text-4xl",
                      mode.latin
                        ? "font-latin font-extrabold"
                        : "font-display font-black",
                    )}
                  >
                    {mode.word}
                  </span>
                  <span className="w-full border-t-2 border-dashed border-current pt-2 text-center text-xs">
                    {mode.ask}
                  </span>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* ── Dashboard preview ── */}
        <section className="px-2 sm:px-4">
          <div className="ink-field mx-auto grid max-w-[88rem] items-center gap-12 rounded-[2.5rem] px-5 py-16 sm:px-12 sm:py-24 lg:grid-cols-2 lg:px-20">
            <div>
              <h2 className="text-3xl font-black leading-snug sm:text-[2.5rem] sm:leading-snug">
                پیشرفتت را می‌بینی، پس ادامه می‌دهی
              </h2>
              <p className="mt-4 leading-loose text-ink-muted">
                هر کتاب نوار پیشرفت مخصوص خودش را دارد. رشته یادگیری، آمار
                روزانه، واژگان آماده مرور و درصد تسلط — همه در یک نگاه.
              </p>
              <ul className="mt-8 space-y-5">
                {[
                  [
                    "نوار پیشرفت هر کتاب",
                    "درصد واژگان یادگرفته‌شده را زنده دنبال کنید.",
                  ],
                  [
                    "صف مرور هوشمند",
                    "دقیقاً بدانید امروز کدام واژگان را باید مرور کنید.",
                  ],
                  [
                    "نقشه فعالیت و رشته",
                    "انگیزه‌تان را با حفظ رشته روزهای مطالعه بالا نگه دارید.",
                  ],
                ].map(([title, desc]) => (
                  <li key={title} className="flex items-start gap-3">
                    <Check
                      className="mt-1 h-5 w-5 shrink-0 text-[hsl(var(--ink-accent))]"
                      strokeWidth={2.5}
                      aria-hidden="true"
                    />
                    <div>
                      <p className="font-bold">{title}</p>
                      <p className="mt-1 text-sm text-ink-muted">{desc}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>

            <div
              role="img"
              aria-label="نمونه‌ی داشبورد: ۱۲ واژه از ۳۰ واژه‌ی امروز و پیشرفت سه کتاب"
              className="rounded-[2rem] bg-card p-6 text-card-foreground sm:p-8"
            >
              <div className="flex items-end justify-between gap-4">
                <p className="flex items-baseline gap-2">
                  <span className="font-display text-6xl font-black leading-none">
                    ۱۸
                  </span>
                  <span className="text-sm text-muted-foreground">
                    واژه برای امروز
                  </span>
                </p>
                <p className="text-sm text-muted-foreground">۱۲ از ۳۰</p>
              </div>
              <div className="hero-ruler mt-5">
                {Array.from({ length: 30 }, (_, i) => (
                  <span
                    key={i}
                    data-filled={i < 12}
                    className={i < 12 ? undefined : "!bg-muted"}
                  />
                ))}
              </div>
              <ul className="mt-8 space-y-5">
                {PREVIEW_BOOKS.map((book) => (
                  <li key={book.title}>
                    <div className="mb-2 flex items-baseline justify-between gap-3">
                      <span dir="ltr" className="font-latin font-semibold">
                        {book.title}
                      </span>
                      <span className="font-display font-bold">
                        {fa(book.pct)}٪
                      </span>
                    </div>
                    <div className="h-2.5 overflow-hidden rounded-full bg-muted">
                      <div
                        className="h-full rounded-full bg-primary"
                        style={{ width: `${book.pct}%` }}
                      />
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* ── Features ── */}
        <section
          id="features"
          className="mx-auto max-w-7xl scroll-mt-8 px-5 py-20 sm:px-8 sm:py-28"
        >
          <SectionTitle lead="ابزارهایی که یادگیری واژگان را از یک کار خسته‌کننده به عادتی روزانه و لذت‌بخش تبدیل می‌کند.">
            همه‌چیز برای یادگیری واقعی
          </SectionTitle>
          <ul className="mt-12 grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
            {FEATURES.map((f) => (
              <li key={f.title} className="border-t-2 border-foreground pt-5">
                <f.icon
                  className="h-6 w-6 text-accent-foreground"
                  aria-hidden="true"
                />
                <h3 className="mt-4 text-lg font-bold">{f.title}</h3>
                <p className="mt-2 text-sm leading-loose text-muted-foreground">
                  {f.desc}
                </p>
              </li>
            ))}
          </ul>
        </section>

        {/* ── Steps ── */}
        <section
          id="how"
          className="mx-auto max-w-7xl scroll-mt-8 px-5 pb-20 sm:px-8 sm:pb-28"
        >
          <SectionTitle>سه قدم تا شروع یادگیری</SectionTitle>
          <ol className="mt-12 grid gap-10 md:grid-cols-3 md:gap-8">
            {STEPS.map((step, i) => (
              <li key={step.num} className="flex items-start gap-6">
                <span
                  aria-hidden="true"
                  className={cn(
                    "flex h-24 w-[4.5rem] shrink-0 items-center justify-center rounded-2xl bg-primary font-display text-5xl font-black text-primary-foreground",
                    i % 2 === 0 ? "rotate-6" : "-rotate-3",
                  )}
                >
                  {step.num}
                </span>
                <div className="pt-1">
                  <h3 className="text-xl font-bold">{step.title}</h3>
                  <p className="mt-2 text-sm leading-loose text-muted-foreground">
                    {step.desc}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        {/* ── Testimonials ── */}
        <section
          id="testimonials"
          className="mx-auto max-w-7xl px-5 pb-20 sm:px-8 sm:pb-28"
        >
          <SectionTitle>یادگیرندگان درباره وکب فلو چه می‌گویند؟</SectionTitle>
          <div className="mt-12 grid gap-5 md:grid-cols-3">
            {TESTIMONIALS.map((t) => (
              <figure
                key={t.name}
                className="surface flex flex-col justify-between gap-8 rounded-[2rem] p-7"
              >
                <blockquote className="leading-loose">«{t.text}»</blockquote>
                <figcaption className="flex items-end justify-between gap-3">
                  <span>
                    <span className="block font-bold">{t.name}</span>
                    <span className="text-xs text-muted-foreground">
                      {t.role}
                    </span>
                  </span>
                  <span
                    className="flex gap-0.5"
                    role="img"
                    aria-label="پنج ستاره"
                  >
                    {[...Array(5)].map((_, i) => (
                      <Star
                        key={i}
                        className="h-4 w-4 fill-primary text-primary"
                      />
                    ))}
                  </span>
                </figcaption>
              </figure>
            ))}
          </div>
        </section>
      </main>

      {/* ── Closing call + footer share one ink sheet ── */}
      <footer className="ink-field relative rounded-t-[2.5rem]">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="flex flex-col items-start justify-between gap-10 py-20 sm:py-24 lg:flex-row lg:items-end">
            <div className="max-w-2xl">
              <h2 className="text-4xl font-black leading-snug sm:text-5xl sm:leading-snug">
                آماده‌ای انگلیسی‌ات را زیر و رو کنی؟
              </h2>
              <p className="mt-5 leading-loose text-ink-muted">
                همین حالا ثبت‌نام کن، کتاب‌هایت را انتخاب کن و پیشرفتت را روز به
                روز تماشا کن — کاملاً رایگان.
              </p>
              <ul className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-sm text-ink-muted">
                {[
                  "بدون نیاز به کارت اعتباری",
                  "شروع فوری",
                  "پیشرفت کاملاً شخصی",
                ].map((item) => (
                  <li key={item} className="flex items-center gap-1.5">
                    <Check
                      className="h-4 w-4 text-[hsl(var(--ink-accent))]"
                      aria-hidden="true"
                    />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
            <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
              <Button asChild className="h-14 rounded-2xl px-8 text-base">
                <Link to="/register">
                  ثبت‌نام رایگان
                  <ArrowLeft aria-hidden="true" />
                </Link>
              </Button>
              <Button
                asChild
                variant="ghost"
                className="h-14 rounded-2xl bg-ink-raised px-8 text-base text-ink-foreground hover:bg-ink-line hover:text-ink-foreground"
              >
                <Link to="/login">قبلاً عضو شدم</Link>
              </Button>
            </div>
          </div>

          <div className="flex flex-col items-center justify-between gap-6 border-t border-ink-line py-8 text-sm text-ink-muted sm:flex-row">
            <div className="flex items-center gap-3">
              <LogoMark className="h-9 w-9" />
              <span>
                <span className="block font-bold text-ink-foreground">
                  وکب فلو
                </span>
                <span className="text-xs">پلتفرم یادگیری واژگان انگلیسی</span>
              </span>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-6">
              <a href="#pillars" className="hover:text-ink-foreground">
                مسیرها
              </a>
              <a href="#library" className="hover:text-ink-foreground">
                کتابخانه
              </a>
              <Link to="/register" className="hover:text-ink-foreground">
                ثبت‌نام
              </Link>
              <Link to="/login" className="hover:text-ink-foreground">
                ورود
              </Link>
            </div>
            <p className="text-xs">© ۱۴۰۴ — تمام حقوق محفوظ است</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
