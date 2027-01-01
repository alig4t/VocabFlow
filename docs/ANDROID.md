# VocabFlow — نسخه‌ی اندروید آفلاین (وکب)

راهنمای معماری و اجرای نسخه اندروید: یادگیری آفلاین و استعلام اشتراک از بازار، بدون بک‌اند برنامه.

> **وضعیت:** با کد تطبیق داده شد در 2026-10-04. مستندات مرتبط: [`FRONTEND.md`](FRONTEND.md) (سوییچ سرویس‌ها)،
> [`NOTIFICATIONS.md`](NOTIFICATIONS.md) (یادآورها)، [`SECURITY-REVIEW.md`](SECURITY-REVIEW.md) (رمزگذاری)، و مهارت
> `.claude/skills/android-build` (روال بیلد).

> این پروژه **یک کدبیس** دارد که هم نسخه‌ی وب (سروری، با لاگین) و هم نسخه‌ی اندروید (آفلاین، بدون سرور) را می‌سازد. تفاوت دو نسخه فقط در **لایه‌ی داده** است که در زمان اجرا سوییچ می‌شود.

---

## ۱. نمای کلی

| ویژگی | نسخه‌ی وب | نسخه‌ی اندروید |
|-------|-----------|----------------|
| منبع داده | سرور (Express + PostgreSQL) از طریق HTTP | **SQLite محلی روی گوشی** |
| اینترنت | لازم است | برای یادگیری لازم نیست؛ خرید/بازیابی/تأیید اشتراک به اینترنت نیاز دارد |
| لاگین/ثبت‌نام | دارد | ندارد؛ کاربر محلی ADMIN، با گارد Premium برای محتوای آموزشی |
| ادمین/مدیریت کاربران و کتاب‌ها | دارد | مخفی است (سروری) |
| ویرایش لغت | روی سرور | محلی روی گوشی |
| داده‌ی اولیه | دیتابیس سرور | seed از فایل‌های JSON داخل خود اپ |

امکانات آفلاین: مرور کتاب‌ها/واژگان با فیلتر، «بلدم/بلد نیستم/نخوانده»، صفحه‌ی مرور آزاد با تلفظ نیتیو، ویرایش لغت و مثال‌ها، واچ‌لیست، و داشبورد با آمار واقعیِ محلی. علاوه بر این‌ها، **سیستم یادگیری روزانه** به‌صورت کامل آفلاین اضافه شده است: «مطالعه امروز» با زمان‌بندی مرور فاصله‌دار **SM-2** (لغات جدید + مرورهای سررسیده)، **برنامه‌ی یادگیری** برای هر جلد (تعداد لغت جدید و هدف روزانه)، **تنظیمات** (جهت مطالعه، پخش خودکار صدا، نمایش فونتیک/مثال، ترتیب کارت‌ها)، و **استریک/هیت‌مپ فعالیت** روی داشبورد. توجه: «مرور آزاد» (علامت‌گذاری دستیِ بلدم/بلد نیستم) از برنامه‌ی SM-2 جداست و در ستون جداگانه‌ای نگهداری می‌شود.

---

## ۲. تکنولوژی‌ها

**اپلیکیشن (مشترک وب و اندروید)**
- React 18 + TypeScript + Vite 5
- Tailwind CSS + shadcn/ui، RTL فارسی، دارک‌مود
- TanStack Query (state سرور/داده)، Zustand (auth)
- react-router-dom v6

**پل نیتیو و آفلاین**
- **Capacitor 6.2.1** (`@capacitor/core`, `@capacitor/cli`, `@capacitor/android`) — بسته‌بندی وب‌اپ داخل APK
- **`@capacitor-community/sqlite` 6.0.2** — پایگاه‌داده‌ی SQLite نیتیو
- **`@capacitor-community/text-to-speech` 5.1.0** — تلفظ نیتیو (نسخه‌ی سازگار با Capacitor 6)
- `@capacitor/app` 6.0.3 (دکمه‌ی back، `appStateChange`)
- `@capacitor/local-notifications` 6.1.3 — یادآورهای محلی (→ `NOTIFICATIONS.md`)
- `@capacitor/status-bar` 6.0.3 — نوار وضعیت overlay (`StatusBarSync.tsx`)
- پلاگین بومی داخلی `SafeAreaPlugin` (`android/app/src/main/java/ir/vocabflow/app/`) — insetهای system bar/cutout برای edge-to-edge (ثبت در `MainActivity`)

**تولچین اندروید**
- JDK **17** (برای Android Gradle Plugin 8.2.1)
- Gradle **8.10.2** (wrapper)، AGP 8.2.1
- Android SDK: `compileSdk/targetSdk = 35`، `minSdk = 28` (Android 9)
- appId: `ir.vocabflow.app`

---

### پشتیبانی اندروید و WebView

حداقل نصب از 2026-10-15 برابر **Android 9 / API 28** است. `minSdk` فقط نسخهٔ سیستم‌عامل را
محدود می‌کند؛ نسخهٔ موتور WebView نیز مستقل است. در Android 9 معمولاً Chrome ارائه‌دهندهٔ WebView
است؛ بالا بردن `minSdk`، Chrome/WebView موجود روی دستگاه یا شبیه‌ساز را به‌روزرسانی نمی‌کند.

از 2026-10-15، بیلد production دو خروجی مستقل دارد. `scripts/conditional-compat.ts` ابتدا خروجی معمول
Vite را می‌سازد، سپس CSS و JavaScript سازگار را جداگانه تولید می‌کند. `scripts/compat-loader.js`
با تشخیص عملی Flex gap و بررسی پشتیبانی `dvh`، `clamp`، logical inset و aspect ratio، **فقط یکی** از
این خروجی‌ها را بارگذاری می‌کند؛ تشخیص بر اساس شمارهٔ اندروید یا متن user-agent نیست.

مسیر معمول همان CSS/JS اصلی است. مسیر سازگار از `@vitejs/plugin-legacy` با هدف Chrome 61 به بالا،
SystemJS و polyfillهای مورد نیاز استفاده می‌کند. `scripts/compat-css.mjs` فقط روی کپی CSS، رنگ‌ها و
selectorها و logical properties را تبدیل می‌کند. `src/compat/` اندازه‌های `min/max/clamp` و viewport،
aspect ratio و فاصلهٔ Flexbox را برای قابلیت‌های غایب محاسبه می‌کند؛ جهت هر عنصر و متغیرهای safe-area
حفظ می‌شوند. Grid gap از ویژگی قدیمی `grid-gap` استفاده می‌کند. CSS معمول داخل legacy JS تزریق نمی‌شود.
این مسیر مخصوص بیلد است؛ سرور توسعهٔ Vite مسیر معمول را دارد.

اعتبارسنجی: `frontend/tests/compat.test.mjs` برای تبدیل CSS و محاسبهٔ اندازه‌ها؛
`node --experimental-websocket tests/compat-ui-smoke.mjs` برای انتخاب خروجی production و هندسهٔ چیدمان.
متغیر `VOCABFLOW_COMPAT_NATIVE=1` همان خروجی production را از طریق CDP در WebView اپ debug نصب‌شده
آزمایش می‌کند، بدون ساخت APK یا پاک‌کردن دیتابیس. نسخهٔ واقعی موتور را با
`adb shell dumpsys webviewupdate` بررسی کن. تست چند صفحه و نمونهٔ چیدمان، تأیید تمام صفحات یا پرداخت
بازار روی همهٔ دستگاه‌ها نیست؛ APK انتشار و دستگاه واقعی بررسی جداگانه می‌خواهند.

در 2026-10-15، انتخاب مسیر سازگار و هندسهٔ فاصله‌ها/RTL/Grid/نسبت تصویر/توابع اندازه و safe-area روی
**Android 9 با WebView 69** در شبیه‌ساز بررسی شد؛ داشبورد و کتابخانه و تغییر تم نیز باز شدند.
مرورگر جدید Chromium 155 فقط خروجی معمول را دریافت کرد. هر ۹۱ asset خروجی معمول با نسخهٔ پیش از
این تغییر بایت‌به‌بایت یکسان بودند. TypeScript هر دو پکیج، بیلد و تست رابط داشبورد نیز گذشتند؛
بررسی قالب‌بندی همچنان ۲۲ فایل قدیمی را گزارش کرد. APK جدید در این مرحله ساخته نشده است.

**کارت مطالعه (2026-10-16):** WebView 69 با وجود `backface-visibility: hidden`، متن و مثال‌های پشتِ
اسکرول‌شوندهٔ `ReviewCard` را به‌صورت آینه‌ای روی وجه جلویی نمایش می‌داد. فقط در CSS خروجی سازگار، چرخش سه‌بعدی این
کارت با تعویض مستقیم وجه جایگزین شده است؛ وجه غیرفعال هم پنهان است و هم لمس دریافت نمی‌کند. این اصلاح
برای کارت مشترک مطالعهٔ امروز، مرور آزاد و تمرین امروز اعمال می‌شود؛ خروجی معمول انیمیشن سه‌بعدی را حفظ
می‌کند. تست رابط سازگاری، رفت‌وبرگشت کارت و دسترسی به دکمه پس از اسکرول را روی شبیه‌ساز بررسی می‌کند؛
مسیر مرورگر جدید از پاسخ‌های نمونهٔ API استفاده می‌کند و پاسخی برای مطالعه ثبت نمی‌کند.

## ۳. معماری

### ۳.۱. سوییچ لایه‌ی داده (وب ↔ آفلاین)

قلب معماری این تابع است:

```ts
// src/lib/platform.ts
import { Capacitor } from '@capacitor/core'
export function isNative(): boolean {
  return Capacitor.isNativePlatform()   // در APK: true — در مرورگر: false
}
```

هر سرویس بین HTTP (وب) و SQLite (اندروید) شاخه می‌زند. `repo.ts` با **import پویا** در یک chunk جدا بارگذاری می‌شود؛ بقیه‌ی وابستگی‌های آفلاین لزوماً از باندل وب حذف نمی‌شوند (هشدار پایین):

```ts
// نمونه: src/services/vocabulary.service.ts
const off = () => import('@/offline/repo')

getWords(filters) {
  if (isNative()) return off().then((o) => o.getWords(filters))   // آفلاین
  return api.get(API_ENDPOINTS.words.list, { params }).then((r) => r.data)   // وب
}
```

سرویس‌های شاخه‌دار: `vocabulary`, `progress`, `book` (فقط `getBooksSimple`/`getVolumes`/`getVolumesSimple`/`getLessonsSimple`)، `dashboard` (شامل `getStats` → `getLearningStats`)، `synonym`, `study` (امروز/لغات امروز/واژه‌های سخت امروز/پاسخ/ثبت سشن)، `plan`، `settings`.
**بدون شاخه (فقط وب):** `auth.service`، `user.service`، و CRUD کتاب/جلد/درس در `book.service` — روی نیتیو به `/api` وب‌ویو می‌خورند و کار نمی‌کنند؛ UIشان روی نیتیو مخفی است.
صفحات React در اغلب موارد مشترک‌اند — فقط لایه‌ی سرویس عوض می‌شود؛ تفاوت‌های UI در بخش ۳.۵.
> ⚠ فقط `repo.ts` با import پویا جدا می‌شود؛ `App.tsx` به‌صورت ایستا `offline/bootstrap` (→ `seed` → `db` و `seed-crypto`) را import می‌کند، پس SQLite و `VITE_SEED_SECRET` در باندل **وب** هم هستند.

### ۳.۲. لایه‌ی داده‌ی آفلاین (`src/offline/`)

| فایل | نقش |
|------|-----|
| `db.ts` | باز کردن اتصال SQLite **رمزشده با SQLCipher** (لایه‌ی امنیتی ۱b) + اسکیمای جداول (آینه‌ی مدل Prisma، ولی تک‌کاربره بدون `userId`) + `migrateSchema()` (افزودن ستون‌های SM-2 به نصب‌های قدیمی) + هلپرهای `query/run`. گذرواژه‌ی DB رندومِ هر دستگاه است و در Keystore ذخیره می‌شود (`androidIsEncryption:true` در `capacitor.config.ts`)؛ نصب‌های plaintextِ قدیمی خودکار مهاجرت می‌شوند. |
| `seed-crypto.ts` | رمزگشایی AES-256-GCM فایل‌های `seed-enc/*.enc` با Web Crypto (لایه‌ی امنیتی ۱)؛ کلید از `VITE_SEED_SECRET`. |
| `seed.ts` | seed اولیه از JSONها؛ منطق پارس مثل `backend/prisma/import-all.ts`؛ idempotent با فلگ `meta.seed_version` |
| `repo.ts` | همه‌ی توابع کوئری (words+فیلترها، progress، books/volumes/lessons، watchlist، ویرایش لغت، داشبورد، synonyms، مطالعه‌ی امروز/پاسخ/سشن، برنامه‌های یادگیری، تنظیمات) با **همان شکل خروجیِ** سرویس‌های HTTP |
| `srs.ts` | آینه‌ی نیتیو موتور SM-2 (مثل `backend/src/modules/study/srs.ts`) — تابع `schedule` و هلپرهای روز |
| `bootstrap.ts` | `prepareNative()` — باز کردن DB و seed در اولین اجرا |

جداول SQLite (۱۴): `books, volumes, lessons, words, word_examples, word_phrases, word_phrase_examples, progress, watchlist, learning_plans, study_sessions, review_events, user_settings, meta`.

جدول `progress` (کلید `word_id, review_mode`) دو مسیرِ مستقل را نگه می‌دارد:
- `status` + SM-2 (`repetitions, interval_days, ease_factor, review_count, correct_count, wrong_count, hard_count, last_reviewed_at, next_review_at, introduced_at`) — برنامه‌ی روزانه.
- `manual_status` — علامت دستیِ «مرور آزاد» (بلدم/بلد نیستم/نخوانده)، جدا از SM-2.

سایر جدول‌ها: `learning_plans` (`daily_new_words, daily_goal, is_active`)، `study_sessions`، `review_events` (لاگ پاسخ‌ها؛ `answerStudy` در `repo.ts` آن را می‌نویسد، SKIP ثبت نمی‌شود)، `user_settings` (تک‌ردیفی `id='local'`، به‌علاوه‌ی ۵ ستون یادآور که در Postgres نیستند)، `meta` (کلید `seed_version` و رکوردهای Trial، کش اشتراک، دسترسی توسعه‌دهنده و ساعت؛ جزئیات در بخش ۸).

تمرین واژه‌های سخت امروز (2026-10-08) با `getTodayHardWords` و `meta.hardTodayCount` در `repo.ts` کاملاً آفلاین اجرا می‌شود. انتخاب با `IN` روی شناسه‌های واجد شرایطِ `review_events`، جهت مطالعه و برنامه‌های فعال انجام می‌شود تا هر واژه فقط یک کارت داشته باشد؛ واژه‌ی حذف‌شده یا پیشرفت ریست‌شده وارد فهرست نمی‌شود. شرط تکمیل صف و قواعد پاسخ/مرز روز دقیقاً مطابق [`BACKEND.md`](BACKEND.md) است. تهیه‌ی این فهرست فقط خواندنی است و به تغییر اسکیما، مهاجرت یا افزایش `SEED_VERSION` نیاز ندارد؛ رابط تمرین، علامت‌گذاری دستی و حالت قفل در [`FRONTEND.md`](FRONTEND.md) شرح داده شده‌اند.

پیشرفت زنده امروز (2026-10-13) در `getStudyToday` از پاسخ‌های ذخیره‌شده و زمان‌بندی فعلی، مطابق قواعد «پیشرفت زنده امروز» در [`BACKEND.md`](BACKEND.md) شمرده می‌شود؛ منتظر ثبت جلسه نمی‌ماند. این اصلاح فقط کوئری خواندن را تغییر می‌دهد و به مهاجرت یا re-seed نیاز ندارد.

**تفاوت‌های عمدی/موجود با Postgres** (هنگام پورت کوئری مهم‌اند):
- بدون `users`/`refresh_tokens`/`learning_modules`/`synonym_groups` و بدون `user_id` در هیچ جدولی (تک‌کاربره). `module_id` با ثابت `MODULE_ID = "offline-vocabulary"` جعل می‌شود.
- `order` → `ord` (کلمه‌ی رزرو)؛ آرایه‌ها → JSON در `TEXT`؛ تاریخ‌ها ISO-8601 UTC به‌صورت رشته (مقایسه‌ی لغوی `<=` درست است).
- **هیچ foreign key یا cascade وجود ندارد.** `repo.deleteWord` دستی cascade می‌کند ولی `review_events` آن لغت را پاک نمی‌کند (در Postgres پاک می‌شود).
- unique constraintهای `volumes`/`lessons` و ستون‌های `created_at`/`updated_at` اکثر جدول‌ها وجود ندارند؛ برخی ستون‌ها nullable‌ترند.
- `srs.ts` از نظر منطق با بک‌اند یکی است (ثابت‌ها، فرمول‌ها، `DAY_START_HOUR = 6`) ولی byte-identical نیست (سبک کد/تایپ‌ها).

> **مهاجرت اسکیمای نصب‌های قدیمی:** چون `CREATE TABLE IF NOT EXISTS` هرگز جدول موجود را تغییر نمی‌دهد، `migrateSchema()` با `PRAGMA table_info` ستون‌های غایب را از آرایه‌های `PROGRESS_ADDED_COLUMNS`، `WORDS_ADDED_COLUMNS`، `USER_SETTINGS_ADDED_COLUMNS` با `ALTER TABLE ... ADD COLUMN` اضافه می‌کند (و اگر `manual_status` تازه اضافه شد، `status` را در آن کپی می‌کند). ایندکس `idx_progress_due` **بعد از** این ADD COLUMNها داخل همین تابع ساخته می‌شود. `DB_VERSION = 1` به `createConnection()` پلاگین پاس داده می‌شود، ولی مهاجرت ستون‌ها با بررسی وجودشان انجام می‌شود، نه با افزایش این نسخه.
>
> **چک‌لیست ستون جدید:** (۱) DDL در `CREATE TABLE`، (۲) ورودی در آرایه‌ی `*_ADDED_COLUMNS` مربوطه — با `DEFAULT` اگر `NOT NULL` است، (۳) ایندکس روی ستون جدید فقط داخل `migrateSchema()`، (۴) اگر seed آن را پر می‌کند، لیست ستون‌های `bulkInsert` در `seed.ts`. جدول کاملاً جدید فقط DDL لازم دارد.

جزئیات سنجش عملکرد و محدودیت‌های شبیه‌ساز در [گزارش عملکرد 2026-10-08](../PERFORMANCE.md) آمده است.

**بازیابی راه‌اندازی (2026-10-20):** `getDb()` پیش از باز کردن اتصال، `checkConnectionsConsistency()` را اجرا می‌کند تا نقشهٔ اتصال‌های JavaScript و پلاگین هماهنگ شوند؛ بازسازی WebView ممکن است اتصال قبلی را فقط در سمت نیتیو باقی بگذارد. این بررسی در مسیر آماده‌سازی اتصال است، نه روی هر کوئری. Promise ناموفق باز کردن/اسکیما در حافظه نگه داشته نمی‌شود و درخواست بعدی می‌تواند دوباره تلاش کند؛ اتصال سالم همچنان مشترک و کش‌شده است. `prepareNative()` درخواست‌های هم‌زمان را در یک آماده‌سازی شریک می‌کند و پیشرفت را به همهٔ فراخوان‌ها می‌فرستد تا remount/StrictMode دو transaction مربوط به seed را هم‌زمان شروع نکند. اسکیما و `SEED_VERSION` تغییر نکرده‌اند. بررسی متمرکز با wrapper واقعی پلاگین و SQLite در `sql.js`: از `frontend/`، `node --test tests/offline-startup.test.mjs`؛ خطاهای باز کردن/اسکیما/مهاجرت، اتصال باقیمانده، seed هم‌زمان و retry، حفظ پیشرفت نصب فعلی و مسیر وب را پوشش می‌دهد. رفتار SQLCipher/چرخهٔ عمر واقعی اندروید در این تغییر روی دستگاه یا شبیه‌ساز بررسی نشده است. رفتار صفحهٔ خطا و تلاش مجدد در [FRONTEND.md](FRONTEND.md) مستند است.

شمارش‌های داشبوردِ جلدهای فعال در یک کوئری تجمیعی انجام می‌شود؛ صف مطالعه ابتدا شناسه‌ها را با سقف هر برنامه انتخاب و سپس کارت‌ها را مشترک بارگذاری می‌کند. بارگذاری کارت‌ها و مثال‌های عبارت‌ها دسته‌های حداکثر ۵۰۰ شناسه دارد و نتیجه را کوتاه نمی‌کند. انتخاب واژه‌های سخت امروز از `IN` روی رویدادهای واجد شرایط استفاده می‌کند تا ایندکس تاریخ یک بار خوانده شود؛ قرارداد خروجی، جهت، وضعیت دستی و SM-2 تغییر نکرده‌اند. اسکیما و `SEED_VERSION` تغییر نکرده‌اند.

**شمارنده‌های واژگان (2026-10-13):** `repo.getStats(scope)` کتاب/جلد/درس/فصل/جستجو را با همان `buildWhere` فهرست واژه‌ها اعمال می‌کند و پیشرفت را فقط برای واژه‌های موجود در آن محدوده می‌شمارد. هر جهت مستقل است و واژه‌های بدون سابقه یا با پاسخ صرفاً روزانه در `NOT_READ` دستی حساب می‌شوند. سرویس وب پاسخ API را به همان نقشهٔ خروجی تبدیل می‌کند؛ قرارداد در [BACKEND.md](BACKEND.md) است. اسکیمای SQLite و نسخهٔ seed تغییر نکرده‌اند. کوئری‌های جدید، فقط‌خواندنی روی دیتابیس SQLCipher شبیه‌ساز متصل و با `sql.js` بررسی شدند؛ UI جدید در مرورگر بررسی شده و APK جدید ساخته نشده است.

**فعالیت جلسهٔ ناتمام (2026-10-15):** `repo.getDashboard()` مرورهای ذخیره‌شده در SQLite را برای heatmap و شمارندهٔ مرور امروز می‌خواند؛ خروج از مطالعه پیش از پایان جلسه دیگر این فعالیت را صفر نمی‌کند. قرارداد شمارش و حفظ سابقهٔ قدیمی با وب یکسان است؛ جزئیات در [BACKEND.md، سیستم یادگیری روزانه](BACKEND.md#سیستم-یادگیری-روزانه-sm-2) آمده است. اسکیمای SQLite و نسخهٔ seed تغییری ندارند.

### ۳.۳. seed اولیه

> **🔒 امنیت داده (لایه‌ی ۱ — رمزگذاری asset):** فایل‌های خامِ JSON دیگر داخل APK نیستند.
> منبعِ plaintext در `frontend/seed-src/` است (بیرون از `public/`، پس بسته‌بندی نمی‌شود). اسکریپت
> `scripts/encrypt-seed.mjs` (با `npm run seed:encrypt`) آن‌ها را با **AES-256-GCM** رمز می‌کند و
> به‌صورت `public/seed-enc/*.enc` می‌گذارد؛ همین‌ها در APK می‌روند. زمان اجرا،
> `src/offline/seed-crypto.ts` با Web Crypto رمزگشایی می‌کند. کلید از `VITE_SEED_SECRET`
> (در `frontend/.env`) مشتق می‌شود و در باندل JS جاسازی می‌شود — پس این **سطح obfuscation** است:
> حمله‌ی «unzip و خواندن JSON» را می‌بندد، نه یک ریورسِ مصمم. جزئیات و لایه‌های بعدی در `SECURITY-REVIEW.md`.
> ⚠️ `frontend/.env` را از دست نده و بین دو سیستم یکسان نگه‌دار، وگرنه encهای قدیمی باز نمی‌شوند.

- منبعِ خامِ کتاب‌ها در `frontend/seed-src/*.json` + `manifest.json` است؛ نسخه‌ی رمزشده در `frontend/public/seed-enc/*.enc` (+ `manifest.json` که plaintext می‌ماند، چون فقط لیست نام فایل‌هاست).
- هنگام `cap sync` فقط `seed-enc` (رمزشده) داخل assets اپ بسته‌بندی می‌شود.
- در **اولین اجرا** `App.tsx` صفحه‌ی `SeedLoader` (نوار پیشرفت) را نشان می‌دهد و `seedIfNeeded()` محتوای ۲۶ فایلِ manifest فعلی را در SQLite درج می‌کند: ۱۴ کتاب، ۲۶ جلد و ۳۲٬۱۷۵ واژه (شمارش 2026-10-08). فایل‌ها یکی‌یکی رمزگشایی و درج می‌شوند؛ از هر جدول فقط باقی‌مانده‌ی دسته‌ی ۲۰۰تایی تا فایل بعد نگه داشته می‌شود. همه‌ی فایل‌ها همچنان در **یک transaction** هستند و خطای خواندن/درج، پاک‌سازی و درج‌های قبلی همان اجرا را rollback می‌کند. بعد از آن seed با فلگ نسخه رد می‌شود.
- پیام پیشرفت `SeedLoader` شناسهٔ `bookSlug` داخل محتوای رمزگشایی‌شده را نمایش می‌دهد، مثل `vocabulary-in-use-basic`؛ برای قالب قدیمی از شناسهٔ استخراج‌شده با همان منطق واردکننده استفاده می‌شود. نام فایل JSON در این پیام نمایش داده نمی‌شود.
- idempotent با فلگ `meta.seed_version` (مقدار فعلی `SEED_VERSION = "5"` در `seed.ts`).
- ⚠️ **بالا بردن `SEED_VERSION` پیشرفت کاربر را پاک می‌کند.** در یک transaction روی همه‌ی جدول‌های `WIPE_TABLES` دستور `DELETE` اجرا می‌شود: `word_phrase_examples, word_phrases, word_examples, words, lessons, volumes, books, progress, watchlist`. همه‌ی idها با `uid()` تازه ساخته می‌شوند، پس `learning_plans`، `review_events` و `study_sessions` (که پاک نمی‌شوند) به جلد/لغت‌هایی اشاره می‌کنند که دیگر وجود ندارند، و ویرایش‌های محلی لغات هم از بین می‌روند. فقط وقتی bump کن که محتوای کتاب‌ها واقعاً عوض شده و این هزینه پذیرفته شده — و این را صریحاً به کاربر بگو.

### ۳.۴. بدون لاگین

```ts
// src/store/authStore.ts — initAuth
if (isNative()) {
  set({ user: LOCAL_USER /* role: ADMIN */, isAuthenticated: true, isReady: true })
  return
}
```
روی نیتیو کاربرِ محلیِ ادمین ست می‌شود تا همه‌ی مسیرها (از جمله ویرایش لغت) باز باشند و صفحه‌ی لاگین نیاید. `App.tsx` مسیر `/` را تا تکمیل onboarding به `/onboarding` و سپس به `/dashboard` هدایت می‌کند.

### ۳.۵. تفاوت‌های UIِ نیتیو
- **سایدبار:** بخش مدیریت سروری (کاربران/کتاب‌ها/پنل) مخفی؛ فقط «افزودن لغت» می‌ماند.
- **داشبورد:** آمار واقعی از progress محلی محاسبه می‌شود (`repo.getDashboard`)؛ روی وب همان آمار واقعی از `/api/dashboard` می‌آید (دیگر mock نیست).
- **کاور کتاب‌ها:** از `public/books/` با نگاشت `COVER_BY_TITLE` در `repo.getDiscovery`.
- **کاور جلدها:** در دیالوگ برنامه‌ی یادگیری، `repo.getVolumes` کاورِ هر جلد را از `public/books/` با نگاشت `VOLUME_COVER_BY_TITLE` می‌سازد (`4000-v1..v6.webp` و `oxford-word-skills-basic/intermediate/advanced.webp`)؛ جلدهای تک‌جلدی به کاور کتاب برمی‌گردند.
- **فونتیک (IPA):** متن آوانگاری با کلاس `.font-ipa` رندر می‌شود (استک sans با Roboto/Noto Sans که گلیف‌های IPA را پوشش می‌دهند)، نه `font-mono`؛ چون Roboto Mono در وب‌ویو اندروید گلیف IPA ندارد و کاراکترها به‌صورت مربع خالی (▯) دیده می‌شدند. (`src/index.css`)
- **تلفظ:** روی نیتیو `TextToSpeech.speak` نیتیو با `lang: 'en'` (نه `en-US` — بسیاری از موتورها رد می‌کنند) و چند تلاش در پنجره‌ی init موتور؛ `speechSynthesis` وب‌ویو روی اندروید voice ندارد. روی وب easy-speech (`src/lib/pronounce.ts`).
- **مسیر `/`:** تا وقتی onboarding تمام نشده → `/onboarding`، بعد → `/dashboard`.
- **یادآورها:** کارت «یادآورها» در `/settings` فقط روی نیتیو (→ `NOTIFICATIONS.md`).
- **Safe area / نوار وضعیت:** با targetSdk 35 اپ edge-to-edge است و `env(safe-area-inset-*)` وب‌ویو ناقص است؛ `SafeAreaPlugin` + `lib/safeArea.ts` + `StatusBarSync.tsx` این را جبران می‌کنند.
- **جهت صفحه:** فقط عمودی (`android:screenOrientation="portrait"` روی `MainActivity` در `AndroidManifest.xml`)؛ با افقی شدن گوشی اپ نمی‌چرخد. (اگر روزی targetSdk به ۳۶ برسد، اندروید ۱۶ این قفل را روی صفحه‌های بزرگ/تبلت نادیده می‌گیرد.)

---

## ۴. پیش‌نیازهای ساخت

> طبق سابقه‌ی پروژه، APK روی **سیستم لینوکس** ساخته می‌شده است. مسیرهای لینوکسی زیر مال همان سیستم‌اند؛ روی
> سیستم ویندوزی (`D:\project\VocabFlow`) از `gradlew.bat` و یک `JAVA_HOME` ویندوزی استفاده کن. روی ویندوز
> تاکنون بیلدی ثبت نشده و آنجا JDK پیش‌فرض نسخه‌ی 21 است (`C:\Program Files\Java\jdk-21`) — JDK 17 همانی است که
> پروژه با آن تست شده (`capacitor.build.gradle` روی Java 17 تنظیم است).

- **Node.js** 20 و npm
- **JDK 17** — لینوکس: `/usr/lib/jvm/java-17-openjdk` (java پیش‌فرض PATH آنجا 11 است)
- **Android SDK** با پلتفرم `android-35` و build-tools 35 — از طریق `ANDROID_HOME` یا `android/local.properties` (`sdk.dir`؛ این فایل در repo نیست)
- Gradle نیازی به نصب دستی ندارد؛ wrapper پین‌شده روی 8.10.2 است (روی سیستم لینوکس فقط همین نسخه کش کامل دارد).

---

## ۵. ساخت APK

```bash
cd frontend

# ۱) نصب وابستگی‌ها (یک‌بار)
npm install

# ۱.۵) رمزگذاری داده‌ی seed (⚠ لازم؛ هر بار که seed-src عوض شد دوباره اجرا کن)
#   plaintext از frontend/seed-src خوانده و AES-256-GCM رمز می‌شود → public/seed-enc/*.enc
#   نیازمند frontend/.env با VITE_SEED_SECRET (کلید مشترکِ رمز/رمزگشایی)
npm run seed:encrypt

# ۲) بررسی تایپ و بیلد وب‌اپ (`npm run build` نیز همین دو مرحله را اجرا می‌کند)
npx tsc --noEmit
npx vite build

# ۳) انتقال assets و پلاگین‌ها به پروژه‌ی اندروید
npx cap sync android

# ۴) ساخت APK دیباگ (با JDK 17)
cd android
JAVA_HOME=/usr/lib/jvm/java-17-openjdk ./gradlew assembleDebug     # لینوکس
# ویندوز (cmd):  set JAVA_HOME=<مسیر JDK 17> && gradlew.bat assembleDebug
```

> `public/seed-enc/` در git ثبت شده، پس مرحله‌ی ۱.۵ فقط وقتی لازم است که `seed-src/` عوض شده باشد.

خروجی:
```
frontend/android/app/build/outputs/apk/debug/app-debug.apk
```
(در روت پروژه هم کپی شده: `VocabFlow-offline-debug.apk`)

> مسیر تاریخی بیلد از `npx vite build` استفاده می‌کرد چون خطاهای تایپیِ قدیمی `npm run build` را متوقف می‌کردند. `npm run build` واقعاً `tsc && vite build` است و بررسی تایپ نباید دور زده شود: یا همان اسکریپت را اجرا کن، یا ابتدا `npx tsc --noEmit` و سپس `npx vite build`.

### نسخه انتشار و خطای شماره نسخه تکراری (2026-10-16)

منبع نسخه، `version` در [`frontend/package.json`](../frontend/package.json) است. [`android/app/build.gradle`](../frontend/android/app/build.gradle) آن را به `versionName` و عدد داخلی `versionCode = major × 10000 + minor × 100 + patch` تبدیل می‌کند؛ مثلاً `1.15.4` برابر `versionName=1.15.4` و `versionCode=11504` است. minor و patch باید عددهای ۰ تا ۹۹ باشند؛ قالب نامعتبر و کد خارج از بازه، Gradle را با خطای روشن متوقف می‌کند.

برای هر انتشار تازه، نسخه package.json را افزایش دهید؛ versionCode خروجی باید از آخرین کد ثبت‌شده در بازار بیشتر باشد. عوض‌کردن نام فایل APK یا نسخه داخل رابط کاربری، نسخه جاسازی‌شده در APK را تغییر نمی‌دهد. پس از تغییر نسخه، خروجی امضاشده جدید بسازید و نسخه داخلی همان فایل را با APK Analyzer اندروید استودیو یا `aapt dump badging <apk>` بررسی کنید. خروجی قدیمی حتی با نام تازه قابل استفاده به‌عنوان نسخه جدید نیست. تنظیم قبلی ثابت (`versionCode=1`، `versionName=1.0`) حذف شده است؛ تغییر این تنظیم، APKهای از قبل ساخته‌شده را اصلاح نمی‌کند.

### نصب روی گوشی
فایل APK را به گوشی منتقل کن → «نصب از منابع ناشناس» را برای فایل‌منیجر/مرورگر فعال کن → نصب. (APK دیباگ با کلید دیباگِ خودکار امضا می‌شود و برای سایدلود کافی است.)

### چرخه‌ی رفرش بعد از تغییر کد (لینوکس)
```bash
cd frontend && npx vite build && npx cap sync android \
  && cd android && JAVA_HOME=/usr/lib/jvm/java-17-openjdk ./gradlew assembleDebug
```

---

## ۶. تنظیمات کلیدی

- **`frontend/capacitor.config.ts`** — `appId: ir.vocabflow.app`، `webDir: dist`.
- **`android/gradle/wrapper/gradle-wrapper.properties`** — پین‌شده روی `gradle-8.10.2-all` (چون کش کامل دارد).
- **`android/variables.gradle`** — `compileSdkVersion/targetSdkVersion = 35`.
- **`android/app/src/main/AndroidManifest.xml`** — علاوه بر `INTERNET`، عنصر زیر برای تلفظ لازم است (اندروید ۱۱+ بدون آن موتور TTS را نمی‌بیند):
  ```xml
  <queries>
    <intent><action android:name="android.intent.action.TTS_SERVICE" /></intent>
  </queries>
  ```
- **آیکون‌ها** — از `public/logo/logo-1024.png` با ImageMagick در `android/app/src/main/res/mipmap-*` ساخته شده‌اند.

---

## ۷. عیب‌یابی

| مشکل | راه‌حل |
|------|--------|
| Gradle می‌خواهد دانلود کند و شبکه ندارد | مطمئن شو `distributionUrl` روی `gradle-8.10.2-all.zip` است (کش کامل دارد؛ `8.2.1` کشِ ناقص دارد). |
| خطای «SDK/platform not found» | `compileSdk` باید ۳۵ باشد (فقط `android-35` نصب است). |
| بیلد با JDK پیش‌فرض شکست می‌خورد | `JAVA_HOME` را روی JDK 17 بگذار (لینوکس: `/usr/lib/jvm/java-17-openjdk`؛ java پیش‌فرض PATH آنجا ۱۱ است). |
| تلفظ بی‌صداست | موتور TTS گوشی را در تنظیمات → «خروجی متن‌به‌گفتار» فعال کن (مثلاً Google TTS). عنصر `<queries>` باید در manifest باشد. |
| seed اولیه طول می‌کشد | طبیعی است (اولین اجرا ~۱۷هزار واژه را درج می‌کند)؛ فقط یک‌بار اتفاق می‌افتد. |
| برای شروع دوباره‌ی seed | داده‌ی اپ را از تنظیمات گوشی پاک کن (فلگ `meta.seed_version` ریست می‌شود). |
| کرش داشبورد با «no such column: next_review_at» روی نصب قدیمی | برطرف شده: ایندکس `idx_progress_due` حالا **داخل** `migrateSchema()` و **بعد از** افزوده‌شدنِ ستون `next_review_at` ساخته می‌شود. با اجرای بعدیِ اپ خودبه‌خود درست می‌شود (self-healing). |
| باز کردن دیالوگ برنامه‌ی یادگیریِ کتاب با خطای `t.map is not a function` | برطرف شده: `bookService.getVolumes()` شاخه‌ی `isNative()` نداشت و به API وب می‌خورد (که `index.html` برمی‌گرداند)؛ حالا `getVolumes` آفلاین در `repo.ts` اضافه شده. |
| فونتیک به‌صورت مربع خالی (▯) دیده می‌شود | برطرف شده: آوانگاری با کلاس `.font-ipa` رندر می‌شود، نه `font-mono` (Roboto Mono در وب‌ویو گلیف IPA ندارد). |

---

## ۸. اشتراک بدون بکاند و Trial

**وضعیت 2026-10-11:** پیاده‌سازی موجود است؛ تنظیم پنل بازار و آزمون پرداخت واقعی پیش‌نیاز انتشارند. بک‌اند وب، schema و `SEED_VERSION` تغییر نکرده‌اند. طرح قدیمی NestJS/MySQL مرجع پیاده‌سازی فعلی نیست.

### قواعد دسترسی و ذخیره‌سازی

- `subscriptionService` و `useEntitlement` مرجع مشترک‌اند. ترتیب دسترسی: تأیید معتبر بازار، Developer Access معتبر، Trial باقی‌مانده/روز فعال، سپس قفل.
- تنها پاسخ موفق `getSubscribedProducts` با رسید امضاشده، package درست و SKU مجاز، کش را تا **۱۶۸ ساعت از زمان تأیید** معتبر می‌کند. پاسخ موفق بدون اشتراک مجاز فوراً کش را غیرفعال می‌کند. خطای اتصال، ورود، Billing یا رسید، وضعیت قبلی را حفظ می‌کند و مهلت را افزایش نمی‌دهد. callback خرید به‌تنهایی کش ایجاد نمی‌کند؛ بعد از خرید استعلام تازه اجرا می‌شود.
- شروع اپ، resume، اتصال دوباره اینترنت، هر بار ورود به صفحه «اشتراک من»، بررسی مجدد و بازیابی از یک مسیر استعلام با ادغام درخواست‌های هم‌زمان استفاده می‌کنند. ورود صفحه از `useSubscription` همان `subscriptionService.refresh()` دکمه «بررسی مجدد» را یک‌بار هنگام mount اجرا می‌کند؛ تغییر state یا تازه‌شدن اطلاعات محلی استعلام دیگری آغاز نمی‌کند. خطا در وضعیت Billing نمایش داده می‌شود و اعتبار ذخیره‌شده را تغییر نمی‌دهد. پل جاوا درخواست‌های Poolakey را صف‌بندی و timeout می‌کند.
- پایان کش یعنی «نیازمند بررسی مجدد»؛ تاریخ خرید + مدت پلن برای تعیین انقضا استفاده نمی‌شود. اشتراک واقعاً منقضی/ریفاندشده ممکن است تا پایان کش دسترسی بدهد؛ تمدید بدون تأیید تازه پس از ۷ روز نیازمند بررسی است.
- کلیدهای `meta`: `trial_v1` (روزهای مصرف‌شده)، `bazaar_subscription_v1` (نتیجه موفق، زمان تأیید فعال، مهلت، SKU/token/JSON/signature)، `developer_grant_v1` و `entitlement_clock_v1`. هیچ جدول/شمارنده موازی یا مهاجرت schema لازم نیست. meta خراب بدون اخطار به Trial نو تبدیل نمی‌شود.
- Trial **۶ روز مطالعه مستقل با مرز ۶ صبح محلی** است. اولین پاسخ غیر-SKIP که واقعاً commit می‌شود یک روز مصرف می‌کند؛ روز ششم تا ۶ صبح بعدی باز می‌ماند. ذخیره پاسخ، `review_events` و مصرف Trial در یک تراکنش‌اند. علامت‌گذاری Free Review نیز روز را مصرف می‌کند، ولی همچنان فقط `manual_status` می‌نویسد و رویداد SM-2 اضافه نمی‌کند. مطالعه آماری/streak معیار Trial نیست. نصب‌های قدیمی ۶ روز کامل می‌گیرند؛ خرید/بازیابی Trial را reset نمی‌کند.
- ساعت با `elapsedRealtime` در همان boot و high-water ذخیره‌شده کنترل می‌شود. عقب‌رفتن بیش از ۲ دقیقه یا ناهنجاری monotonic کش بازار را تا تأیید تازه غیرقابل استفاده می‌کند؛ عقب‌رفتن کوچک‌تر هم deadline را جلو نمی‌برد. Android 22/23 شناسه boot پایدار ندارد و کنترل monotonic آن محدود به همان process است. تشخیص عبور زمان هنگام خاموشی/تغییر ساعت با دقت کمتر از high-water، بدون ساعت سرور تضمین نمی‌شود. بررسی دوره‌ای و تایمر مهلت صفحه باز را می‌بندند و مسیر ذخیره پاسخ نیز دوباره دسترسی را بررسی می‌کند.
- نصب مجدد Trial/meta را از بین می‌برد؛ با همان حساب بازار و اینترنت، «بازیابی خرید» استعلام SDK را اجرا می‌کند. پیشرفت و Trial قبلی از بازار بازیابی نمی‌شوند؛ جلوگیری قطعی از Trial تازه پس از حذف داده، بدون سرور ممکن نیست.

### تنظیم بازار

پل در `android/app/src/main/java/ir/vocabflow/app/BazaarBillingPlugin.java` با [Poolakey 2.2.0](https://github.com/cafebazaar/Poolakey/tree/2.2.0) کار می‌کند. بررسی داخلی SDK که رسید نامعتبر را بی‌صدا حذف می‌کند خاموش است؛ پل **تمام رسیدها را خودش با SHA1withRSA بررسی می‌کند** و رسید نامعتبر را خطا می‌داند تا با پاسخ معتبرِ خالی اشتباه نشود.

از پوشه `frontend/`:

```powershell
node scripts/developer-code.mjs --init
```

این دستور `android/billing.local.properties` را از `billing.properties.example` می‌سازد و راز تصادفی Developer Access را ایجاد می‌کند. فایل واقعی ignored است. چهار مقدار زیر را از پنل برنامه بازار وارد کنید (هر مقدار در یک خط):

| کلید | مقدار |
|---|---|
| `bazaar.rsaPublicKey` | کلید عمومی RSA برنامه؛ کلید محرمانه Developer API لازم نیست |
| `bazaar.monthlySku` | SKU اشتراک ماهانه |
| `bazaar.quarterlySku` | SKU اشتراک سه‌ماهه |
| `bazaar.yearlySku` | SKU اشتراک سالانه |

سه محصول باید از نوع اشتراک، با دوره‌های موردنظر و قیمت معتبر در پنل فعال باشند. package پنل باید `ir.vocabflow.app` و امضای نسخه آزمایشی/انتشار مطابق تنظیم بازار باشد. قیمت UI از SDK می‌آید؛ تا تکمیل تنظیمات و دریافت قیمت، خرید غیرفعال است. تغییر properties نیاز به کامپایل دوباره اندروید دارد. فایل محلی را امن نگه دارید تا راز Developer Access بین بیلدها ثابت بماند.

### نمایش وضعیت اشتراک و تاریخ پایان (2026-10-16)

- در `/subscription`، تأیید معتبر بازار با کارت و نشان سبز و نام پلن، مثل «اشتراک یک‌ماهه فعال است»، نمایش داده می‌شود. نام پلن از تطبیق SKU رسید تأییدشده با پیکربندی بومی به دست می‌آید؛ انتخاب یا callback خرید به‌تنهایی مبنای نمایش پلن فعال نیست. اگر تطبیق ممکن نباشد عنوان عمومی «اشتراک شما فعال است» نشان داده می‌شود.
- `EntitlementSnapshot.bazaarProductIds` شناسه‌های یکتای خریدهای ذخیره‌شده را فقط تا زمانی برمی‌گرداند که کش بازار قابل استفاده است. داده از `bazaar_subscription_v1` فعلی خوانده می‌شود؛ schema، قالب meta و seed تغییری ندارند. پس از پایان مهلت، تغییر مشکوک ساعت یا پاسخ معتبر خالی، پلن فعال نمایش داده نمی‌شود. خطای استعلام، اطلاعات و مهلت تأیید قبلی را حفظ می‌کند؛ پیام خطا مستقل از وضعیت دسترسی و با رنگ قرمز نشان داده می‌شود.
- پیام نتیجهٔ استعلام نوع `success`، `info` یا `error` دارد؛ «اشتراک از بازار تأیید شد» با تیک سبز نمایش داده می‌شود و پیام موفق قبلی پس از پایان اعتبار کش نشان داده نمی‌شود. زمان تأیید و مهلت آفلاین در بخش جمع‌شوندهٔ «جزئیات تأیید و استفاده آفلاین» قرار دارند؛ مهلت ۱۶۸ساعته تاریخ پایان اشتراک نیست. هنگام دسترسی اشتراکی/توسعه‌دهنده، روزهای آزمایشی باقی‌مانده به‌عنوان محفوظ برای بعد معرفی می‌شوند.
- رسید [`PurchaseInfo` در Poolakey 2.2.0](https://github.com/cafebazaar/Poolakey/blob/2.2.0/poolakey/src/main/java/ir/cafebazaar/poolakey/entity/PurchaseInfo.kt) زمان خرید را دارد، اما تاریخ پایان/تمدید را ندارد. API سروری بازار در [بررسی وضعیت اشتراک](https://developers.cafebazaar.ir/fa/document/in-app-billing/api/subscription/) و [دریافت اشتراک فعال](https://developers.cafebazaar.ir/fa/document/in-app-billing/api/active-subscription/) فیلد `validUntilTimestampMsec` و `autoRenewing` را با `access_token` معتبر می‌دهد. برای تمدید خودکار، تاریخ مربوط به تمدید بعدی است؛ برای اشتراک بدون تمدید خودکار، تاریخ پایان دوره است. استفادهٔ امن از آن به اتصال سروری و نگه‌داری اعتبارنامه‌های Developer API خارج از APK نیاز دارد و در معماری فعلی پیاده نشده است. UI تاریخ «خرید + مدت پلن» را به‌عنوان انقضای قطعی محاسبه نمی‌کند و برای تاریخ پایان/تمدید، کاربر را به حساب بازار راهنمایی می‌کند.

### تخفیف پویا در صفحه اشتراک (2026-10-16)

- فلگ مرکزی `SUBSCRIPTION_DISCOUNTS_ENABLED` در [`frontend/src/config/subscription.ts`](../frontend/src/config/subscription.ts) پیش‌فرض `true` است. با `false` شدن، ورودی صفحه پنهان می‌شود و سرویس خرید نیز هیچ `dynamicPriceToken` ارسال نمی‌کند، حتی اگر فراخواننده مقداری بدهد. این فلگ زمان بیلد است؛ غیرفعال‌کردن آن برای نسخه‌های نصب‌شده نیازمند انتشار نسخه جدید است.
- صفحه `/subscription` ابتدا «کد تخفیف وکب فلو وارد نشده (اختیاری)» و دکمه «درج کد تخفیف» را نشان می‌دهد. دکمه مودال ورود توکن یک‌بارمصرف تولیدشده خارج از اپ را باز می‌کند؛ پس از ثبت، خود کد و دکمه «ویرایش کد» نمایش داده می‌شوند. ویرایش با کد فعلی باز می‌شود؛ انصراف تغییرات ثبت‌نشده را کنار می‌گذارد و «حذف کد» خرید را به حالت بدون تخفیف برمی‌گرداند. اشتراک همان SKU را بخرید. مسیر موجود صفحه → `useSubscription` → `subscriptionService.purchase` → پل `BazaarBilling.subscribe`، توکن را در پارامتر سوم `PurchaseRequest` پولکی ارسال می‌کند. این مسیر با کادر کد تخفیف داخل پرداخت بازار متفاوت است.
- بدون کد، خرید عادی است. هنگام ثبت در مودال فاصله ابتدا/انتها حذف و قالب سه‌بخشی JWT بررسی می‌شود؛ خطای فرمت داخل مودال می‌ماند. مستندات بازار API جداگانه‌ای برای تأیید قطعی پیش از خرید معرفی نمی‌کند، بنابراین صرف بررسی فرمت با تیک سبز اعتبار نمایش داده نمی‌شود؛ صحت امضا، SKU/package، زمان انقضا، یک‌بارمصرف بودن و قیمت را بازار هنگام پرداخت بررسی می‌کند. ادعاهای JWT در اپ مبنای قیمت یا دسترسی نمی‌شوند. خطای تخفیف به خرید خودکار با قیمت کامل تبدیل نمی‌شود.
- توکن فقط در state صفحه نگه‌داری و پس از موفقیت مسیر خرید پاک می‌شود؛ در SQLite/localStorage ذخیره نمی‌شود. کلید امضای تخفیف نباید در APK یا فایل‌های tracked قرار گیرد. برای صدور دستی آزمایشی، ابزار مستقل محلی `bazaar-discount-tool/` در ریشه پروژه ignored است؛ توزیع خودکار توکن به کاربران در این نسخه پیاده نشده است.
- قیمت کارت‌ها همان قیمت عادی دریافتی از بازار است؛ مبلغ نهایی تخفیف در پرداخت بازار مشخص می‌شود. تخفیف فقط همان خرید را پوشش می‌دهد و تمدید خودکار با قیمت اصلی پنل انجام می‌شود. بازار ۱۳.۳.۰ به بعد لازم است؛ SDK در نسخه ناسازگار خطا می‌دهد. پذیرش `price: 0` و خرید واقعی با توکن هنوز روی دستگاه تأیید نشده‌اند. مرجع: [مستند رسمی تخفیف پویا](https://developers.cafebazaar.ir/fa/guidelines/in-app-billing/dynamic-discount).

### Developer Access

۷ ضربه متوالی روی عنوان «وکب فلو» در `/about` (حداکثر ۱۵۰۰ms فاصله) شیت موجود را باز می‌کند. کد همان روز میلادی تهران، با `HMAC-SHA256(secret, "VocabFlow|YYYYMMDD")` و ۵ بایت اول به Crockford Base32، پیشوند `VF-` و ۸ کاراکتر ساخته می‌شود. تولید کد از `frontend/`:

```powershell
node scripts/developer-code.mjs
```

کد ۳۰ روز دسترسی مستقل می‌دهد؛ تکرار کد همان روز مهلت را تمدید نمی‌کند. این راز داخل APK قرار می‌گیرد و مرز امنیتی production نیست. کلید محرمانه API بازار هرگز وارد این فایل/اپ نمی‌شود.

### بررسی و پیش‌نیاز انتشار

```powershell
# از frontend/
node --test tests/subscription.test.mjs
# مرورگر Chromium و Vite فعال لازم است؛ متغیرهای اختیاری:
# VOCABFLOW_CHROME و VOCABFLOW_VITE_URL
node tests/subscription-ui-smoke.mjs
# از frontend/android/، فقط کامپایل جاوا، بدون ساخت APK
.\gradlew.bat :app:compileDebugJavaWithJavac --console=plain --no-daemon
```

تست‌های منطق و تراکنش از کد واقعی و SQLite حافظه‌ای `sql.js` استفاده می‌کنند؛ آزمون UI مرز Billing/storage را شبیه‌سازی می‌کند. این‌ها صحت Poolakey زنده، SQLCipher روی دستگاه، نصب مجدد یا انتشار بازار را ثابت نمی‌کنند. روی دستگاه با بازار و حساب تست باید خرید هر سه SKU، تمدید/لغو/عدم خرید، امضای رسید، بازیابی پس از نصب مجدد، قطع اینترنت/Billing، مرز ۱۶۸ ساعت وسط جلسه، روز ششم/۶ صبح، عقب‌بردن ساعت و بازکردن دوباره اپ بررسی شوند. پاک‌کردن داده برای سناریوی نصب مجدد فقط روی نصب تست انجام شود.
