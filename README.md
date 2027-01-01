<div align="center">

<img src="frontend/public/logo/logo-192-192.png" alt="لوگوی وکب" width="112">

# وکب | VocabFlow

یادگیری واژگان انگلیسی با مرور فاصله‌دار، برای فارسی‌زبان‌ها

**React 18 · TypeScript · Express · PostgreSQL · Capacitor (Android)**

</div>

> **In English:** VocabFlow is a Persian (RTL) app for learning English words, phrasal verbs and collocations from
> well-known vocabulary books. It schedules daily reviews with the SM-2 spaced-repetition algorithm. One codebase
> ships a web app (Express + PostgreSQL) and a fully offline Android app (on-device encrypted SQLite).

<div dir="rtl" align="right">

## وکب چیست؟

وکب واژه‌های کتاب‌های معروف زبان را به یک برنامه‌ی روزانه تبدیل می‌کند. یک کتاب و سطح انتخاب می‌کنی، تعداد
واژه‌ی جدید روزانه را مشخص می‌کنی و برنامه هر روز می‌گوید چه چیزی را یاد بگیری و چه چیزی را مرور کنی.

سه مسیر یادگیری دارد:

| مسیر | نمونه‌ی منابع |
|---|---|
| **واژگان** | 4000 Essential English Words، 504، Oxford Word Skills، Vocabulary in Use، Barron's (GRE، IELTS، TOEFL) |
| **افعال عبارتی و اصطلاحات** | Phrasal Verbs in Use، Idioms in Use، Idioms and Phrasal Verbs |
| **باهم‌آیی‌ها** | Collocations in Use، 1000 English Collocations |

## امکانات

### مطالعه‌ی روزانه
- زمان‌بندی مرور با الگوریتم **SM-2**؛ هر واژه نزدیک زمان فراموشی دوباره می‌آید.
- برنامه‌ی جدا برای هر جلد، با ۱۰ تا ۵۰ واژه‌ی جدید و سقف مرور قابل تنظیم در روز.
- دو جهت مطالعه، **انگلیسی به فارسی** و **فارسی به انگلیسی**، با پیشرفت مستقل و جابه‌جایی از صفحه‌ی خانه.
- جلسه‌ی نیمه‌تمام از همان کارت ادامه پیدا می‌کند.
- تمرین جداگانه‌ی واژه‌های جدید و واژه‌های سخت همان روز.

### کارت واژه
- معنی، تعریف، آوانگاری، نوع کلمه، مثال با ترجمه، و مترادف و متضاد (هرجا منبع داشته باشد).
- تلفظ واژه و مثال‌ها، با پخش خودکار قابل تنظیم.
- ویرایش معنی از روی همان کارت (در وب برای مدیر).

### مرور آزاد و جستجو
- مرور دلخواه با علامت «بلدم / بلد نیستم»، بدون اثر روی زمان‌بندی روزانه.
- جستجو و فیلتر بر اساس کتاب، جلد، درس، فصل و وضعیت.

### آمار
- پیشرفت امروز، روزهای پیاپی، دقت پاسخ‌ها، نقشه‌ی فعالیت، وضعیت حافظه و فهرست واژه‌های سخت.

### ظاهر
- رابط فارسی و راست‌به‌چپ، مناسب موبایل و دسکتاپ، با سه تم روشن، تیره و مطالعه.
- کار با صفحه‌کلید در صفحه‌های مرور.

### فقط اندروید
- یادگیری کاملاً آفلاین و بدون ثبت‌نام، با پایگاه داده‌ی رمزگذاری‌شده روی گوشی.
- یادآورهای محلی مطالعه.
- دوره‌ی آزمایشی و اشتراک کافه‌بازار. پیاده‌سازی شده، ولی پرداخت واقعی هنوز آزمایش نشده است.

### فقط وب
- حساب کاربری و پنل مدیریت کاربران، کتاب‌ها، جلدها، درس‌ها و واژه‌ها.

## تکنولوژی‌ها

| بخش | ابزارها |
|---|---|
| **فرانت‌اند** | React 18، TypeScript، Vite 5، Tailwind CSS، shadcn/ui (Radix)، TanStack Query 5، Zustand، React Router 6، React Hook Form، Zod |
| **بک‌اند** | Node.js 20، Express 4، TypeScript، Prisma 5.22، PostgreSQL 16، JWT، Zod، Helmet |
| **اندروید** | Capacitor 6، SQLite با SQLCipher، Text-to-Speech، Local Notifications، Poolakey |
| **توسعه** | Docker Compose، Prettier، `node:test` |

## معماری

یک کد فرانت‌اند، دو محصول می‌سازد. لایه‌ی سرویس‌ها تشخیص می‌دهد برنامه کجا اجرا شده و داده را از جای درست می‌خواند.

| | وب | اندروید |
|---|---|---|
| **داده** | Express API و PostgreSQL | SQLite رمزگذاری‌شده روی گوشی |
| **حساب** | ورود با JWT، نقش‌های کاربر و مدیر | بدون ورود، یک کاربر محلی |
| **محتوا** | واردشده از پوشه‌ی `books/` | داده‌ی رمزگذاری‌شده داخل APK |
| **اینترنت** | لازم | فقط برای خرید و بررسی اشتراک |

</div>

```
backend/             Express API + Prisma (schema, migrations, import scripts)
frontend/src/        React app
frontend/src/offline on-device SQLite layer for Android
frontend/android/    Capacitor Android project
books/               book data imported into PostgreSQL
docs/                reference documentation
```

<div dir="rtl" align="right">

## راه‌اندازی نسخه‌ی وب

پیش‌نیازها: Node.js 20 و Docker.

**۱. پایگاه داده و بک‌اند**

</div>

```bash
docker compose up -d                 # PostgreSQL on :5432

cd backend
npm install
cp .env.example .env                 # then edit it, see below
npm run db:migrate
npm run db:generate
npm run db:seed                      # base data + development accounts
npm run db:seed-all-datas            # imports every book in books/
npm run dev                          # http://localhost:3000
```

<div dir="rtl" align="right">

در `backend/.env` نام کاربری و رمز `DATABASE_URL` را با مقدارهای `docker-compose.yml` یکی کن و برای `JWT_SECRET` و
`JWT_REFRESH_SECRET` مقدارهای تصادفی خودت را بگذار.

**۲. فرانت‌اند، در یک ترمینال دیگر**

</div>

```bash
cd frontend
npm install
npm run dev                          # http://localhost:5173
```

<div dir="rtl" align="right">

حساب‌های توسعه که `db:seed` می‌سازد (فقط برای اجرای محلی):

| نقش | ایمیل | رمز |
|---|---|---|
| مدیر | `admin@example.com` | `Admin123!` |
| کاربر | `user@example.com` | `User123!` |

## ساخت نسخه‌ی اندروید

به JDK 17، Android SDK 35 و `VITE_SEED_SECRET` در `frontend/.env` نیاز دارد. حداقل نسخه‌ی پشتیبانی‌شده Android 9 است.
مراحل کامل در [`docs/ANDROID.md`](docs/ANDROID.md) آمده است.

## بررسی کد

</div>

```bash
cd backend  && npx tsc --noEmit
cd frontend && npx tsc --noEmit
cd frontend && node --test tests/study-progress.test.mjs tests/vocabulary.test.mjs
```

<div dir="rtl" align="right">

تست‌ها روی بخش‌های مهم متمرکزند و کل برنامه را پوشش نمی‌دهند. بقیه‌ی تست‌ها در `frontend/tests/` هستند.

## مستندات

| سند | موضوع |
|---|---|
| [`docs/README.md`](docs/README.md) | نقشه‌ی همه‌ی مستندات |
| [`docs/BACKEND.md`](docs/BACKEND.md) | API، صف روزانه و الگوریتم مرور |
| [`docs/FRONTEND.md`](docs/FRONTEND.md) | صفحه‌ها، لایه‌ی داده و رابط کاربری |
| [`docs/ANDROID.md`](docs/ANDROID.md) | نسخه‌ی آفلاین، ساخت APK و اشتراک |
| [`docs/NOTIFICATIONS.md`](docs/NOTIFICATIONS.md) | یادآورهای مطالعه |
| [`docs/CONTENT_PIPELINE.md`](docs/CONTENT_PIPELINE.md) | افزودن و به‌روزرسانی کتاب‌ها |
| [`MEMORY.md`](MEMORY.md) | تصمیم‌های فنی و مشکلات شناخته‌شده |

</div>
