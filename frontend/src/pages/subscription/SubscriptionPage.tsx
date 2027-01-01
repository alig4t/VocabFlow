import { useState } from "react";
import { Crown, Check } from "lucide-react";
import {
  SUBSCRIPTION_DISCOUNTS_ENABLED,
  SUBSCRIPTION_PLANS,
} from "../../config/subscription";
import { useSubscription } from "../../hooks/useSubscription";
import { Button } from "../../components/ui/button";
import { DiscountCodeEntry } from "../../components/subscription/DiscountCodeEntry";
import { SubscriptionStatusCard } from "../../components/subscription/SubscriptionStatusCard";
import { PageLoader } from "../../components/layout/PageLoader";
import { isNative } from "../../lib/platform";

const date = (time: number | null) =>
  time === null
    ? "هنوز تأییدی دریافت نشده"
    : new Intl.DateTimeFormat("fa-IR", {
        dateStyle: "medium",
        timeStyle: "short",
      }).format(new Date(time));

export function SubscriptionPage() {
  // One-use tokens stay in memory; they are never persisted with entitlement.
  const [discountToken, setDiscountToken] = useState("");
  const { entitlement, billing, configuration, products, actions } =
    useSubscription();
  if (!isNative())
    return (
      <p dir="rtl" className="font-persian">
        اشتراک در نسخه اندروید در دسترس است.
      </p>
    );
  if (entitlement.isPending) return <PageLoader />;
  if (entitlement.isError)
    return (
      <div dir="rtl" className="space-y-4 text-center font-persian">
        <p>اطلاعات دسترسی بارگذاری نشد.</p>
        <Button onClick={() => void entitlement.refetch()}>تلاش مجدد</Button>
      </div>
    );
  const access = entitlement.data;
  const busy = billing.refreshing || billing.purchasing;

  return (
    <div dir="rtl" className="mx-auto max-w-3xl space-y-6 pb-6 font-persian">
      <header className="space-y-2 text-center">
        <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-primary text-primary-foreground">
          <Crown className="h-8 w-8" aria-hidden="true" />
        </span>
        <h1 className="text-3xl font-black">اشتراک من</h1>
        <p className="text-sm leading-7 text-muted-foreground">
          دسترسی به مطالعه، مرور آزاد و همه واژگان
        </p>
      </header>

      <SubscriptionStatusCard
        access={access}
        products={configuration.data?.products}
        billing={billing}
        onRefresh={() => void actions.refresh().catch(() => undefined)}
        onRestore={() => void actions.restore().catch(() => undefined)}
      />

      <section className="space-y-2 surface rounded-3xl p-5 sm:p-6">
        <h2 className="font-bold">دوره آزمایشی</h2>
        {(access.source === "bazaar" || access.source === "developer") && (
          <p className="text-xs leading-6 text-success">
            روزهای آزمایشی شما برای بعد محفوظ‌اند.
          </p>
        )}
        <p className="text-sm">
          {new Intl.NumberFormat("fa-IR").format(access.trialRemainingDays)} روز
          مطالعه باقی مانده
        </p>
        {access.trialDayActive && (
          <p className="text-sm font-semibold text-accent-foreground">
            روز آزمایشی امروز تا ساعت ۶ صبح بعدی در دسترس است.
          </p>
        )}
        <p className="text-xs leading-6 text-muted-foreground">
          دوره آزمایشی ۶ روز مطالعه است. هنگام دسترسی با اشتراک یا دسترسی
          توسعه‌دهنده، روز آزمایشی مصرف نمی‌شود.
        </p>
        {access.source === "trial" && (
          <p className="text-sm font-semibold text-accent-foreground">
            در حال استفاده از دوره آزمایشی
          </p>
        )}
      </section>

      {access.developerUntil !== null && (
        <section className="space-y-2 surface rounded-3xl p-5 sm:p-6">
          <h2 className="font-bold">دسترسی توسعه‌دهنده</h2>
          <p className="text-sm text-muted-foreground">
            اعتبار تا: {date(access.developerUntil)}
          </p>
        </section>
      )}

      <section className="space-y-4">
        <h2 className="text-xl font-black">انتخاب اشتراک</h2>
        <ul className="flex flex-wrap gap-3 text-sm text-muted-foreground">
          {["همه کتاب‌ها", "مطالعه روزانه", "مرور آزاد", "همه واژگان"].map(
            (text) => (
              <li key={text} className="flex items-center gap-1">
                <Check className="h-4 w-4 text-foreground" />
                {text}
              </li>
            ),
          )}
        </ul>
        {SUBSCRIPTION_DISCOUNTS_ENABLED && (
          <DiscountCodeEntry
            value={discountToken}
            onChange={setDiscountToken}
            disabled={busy}
          />
        )}
        <div className="grid gap-3 sm:grid-cols-3">
          {SUBSCRIPTION_PLANS.map((plan) => {
            const sku = configuration.data?.products.find(
              (item) => item.plan === plan.id,
            )?.sku;
            const product = products.data?.find((item) => item.sku === sku);
            return (
              <article
                key={plan.id}
                className="space-y-4 surface rounded-3xl p-5 text-center"
              >
                <h3 className="font-bold">{plan.title}</h3>
                <p className="text-xs text-muted-foreground">{plan.period}</p>
                <p className="min-h-6 text-sm font-semibold">
                  {product?.price ?? "قیمت از بازار دریافت می‌شود"}
                </p>
                <Button
                  className="w-full"
                  disabled={busy || !product || !configuration.data?.configured}
                  onClick={() =>
                    void actions
                      .purchase(
                        plan.id,
                        SUBSCRIPTION_DISCOUNTS_ENABLED
                          ? discountToken
                          : undefined,
                      )
                      .then(() => setDiscountToken(""))
                      .catch(() => undefined)
                  }
                >
                  {billing.purchasing ? "در حال خرید…" : "خرید اشتراک"}
                </Button>
              </article>
            );
          })}
        </div>
        {configuration.data?.configured === false && (
          <p
            role="status"
            className="text-center text-sm text-muted-foreground"
          >
            خرید اشتراک هنوز آماده نیست؛ دوره آزمایشی در دسترس است.
          </p>
        )}
        {(products.isError || configuration.isError) && (
          <div className="space-y-2 text-center">
            <p className="text-sm text-muted-foreground">
              اطلاعات اشتراک‌ها دریافت نشد.
            </p>
            <Button
              variant="outline"
              disabled={busy}
              onClick={() => {
                void configuration.refetch();
                void products.refetch();
              }}
            >
              دریافت دوباره قیمت‌ها
            </Button>
          </div>
        )}
      </section>
    </div>
  );
}
