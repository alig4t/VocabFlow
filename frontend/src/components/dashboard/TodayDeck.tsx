import { Link } from "react-router-dom";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";
import type { ReviewMode, Word } from "@/types";

/** First sense only — a card has room for one meaning, not the whole entry. */
function firstSense(text: string): string {
  return text.split(/[،,؛;]/)[0].trim() || text;
}

function wordSize(text: string): "sm" | "md" | "lg" {
  const longest = Math.max(...text.split(/\s+/).map((part) => part.length));
  if (text.length > 24 || longest > 12) return "sm";
  if (text.length > 14 || longest > 9) return "md";
  return "lg";
}

interface TodayDeckProps {
  /** A real word from today's queue; only its question side is ever shown. */
  word?: Word;
  direction: ReviewMode;
  /** Today's queue is finished. `celebrate` only when something was studied. */
  done?: boolean;
  celebrate?: boolean;
}

/**
 * Today's queue as a deck of cards — the two leaning pages of the logo with a
 * paper card on top. The card asks; the answer is left for the study session.
 */
export function TodayDeck({
  word,
  direction,
  done = false,
  celebrate = false,
}: TodayDeckProps) {
  const fromEnglish = direction === "EN_TO_FA";
  const sheets = (
    <>
      <span className="today-deck-back" aria-hidden="true" />
      <span className="today-deck-mid" aria-hidden="true" />
    </>
  );

  if (done) {
    return (
      <div className="today-deck" aria-hidden="true">
        {sheets}
        <span className="today-deck-top">
          <span />
          <span className="flex justify-center">
            <Check
              className="h-16 w-16 sm:h-24 sm:w-24"
              strokeWidth={2.6}
              data-study-complete={celebrate ? "true" : undefined}
            />
          </span>
          <span className="today-deck-label text-center">
            تا فردا استراحت کن
          </span>
        </span>
      </div>
    );
  }

  // Before the first plan there is no queue yet, so the card shows a sample.
  const text = word
    ? fromEnglish
      ? word.eng
      : firstSense(word.per)
    : fromEnglish
      ? "begin"
      : "شروع کردن";

  return (
    <Link
      to={word ? "/study" : "/library"}
      className="today-deck"
      aria-label={
        word
          ? `شروع مطالعه؛ یکی از واژه‌های امروز: ${text}`
          : "انتخاب کتاب از کتابخانه"
      }
    >
      {sheets}
      <span className="today-deck-top">
        <span className="today-deck-label">
          {word ? "از صف امروز" : "کارت نمونه"}
        </span>
        <span>
          <span
            dir={fromEnglish ? "ltr" : "rtl"}
            data-size={wordSize(text)}
            className={cn(
              "today-deck-word block",
              fromEnglish ? "font-latin" : "font-display",
            )}
          >
            {text}
          </span>
          {fromEnglish && word?.pronunciation && (
            <span dir="ltr" className="today-deck-ipa font-ipa text-center">
              {word.pronunciation}
            </span>
          )}
        </span>
        <span className="today-deck-blank">
          {fromEnglish ? "معنی؟" : "به انگلیسی؟"}
        </span>
      </span>
    </Link>
  );
}
