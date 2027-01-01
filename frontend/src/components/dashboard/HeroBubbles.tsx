/**
 * The hero's illustration: an English word and its Persian meaning, drawn as
 * two speech bubbles that talk to each other. The word and the eyes follow the
 * state of the day. Everything is inline SVG on theme tokens, so it needs no
 * image file and suits the yellow of all three themes.
 */
const MOODS = {
  /** Words are waiting, none answered yet. */
  start: { en: "ready?", fa: "آماده‌ای؟", eyes: "meet" },
  /** Part of today's queue is answered. */
  reading: { en: "keep going", fa: "ادامه بده", eyes: "read" },
  /** Nothing left for today. */
  done: { en: "well done", fa: "آفرین", eyes: "happy" },
  /** No book chosen yet. */
  empty: { en: "hello", fa: "سلام", eyes: "meet" },
  /** Today's plan failed to load. */
  error: { en: "oops", fa: "ای وای", eyes: "crossed" },
} as const;

export type HeroMood = keyof typeof MOODS;
type Eyes = (typeof MOODS)[HeroMood]["eyes"];

/** A pair of eyes centred on (x, y); `toward` is where the other bubble is. */
function EyePair({
  x,
  y,
  look,
  toward,
}: {
  x: number;
  y: number;
  look: Eyes;
  toward: 1 | -1;
}) {
  return (
    <g transform={`translate(${x} ${y})`}>
      {[-25, 25].map((cx) => (
        <g key={cx} transform={`translate(${cx} 0)`}>
          {look === "happy" ? (
            <path className="hero-eye-line" d="M-15 7a15 15 0 0 1 30 0" />
          ) : look === "crossed" ? (
            <path className="hero-eye-line" d="M-11-11 11 11M11-11-11 11" />
          ) : (
            <>
              <circle className="hero-eye" r="20" />
              <circle
                className="hero-pupil"
                r="10"
                cx={look === "read" ? toward * 3 : toward * 8}
                cy={look === "read" ? 9 : toward * 4}
              />
            </>
          )}
        </g>
      ))}
    </g>
  );
}

/** Decorative: the sheet beside it says the same thing in words. */
export function HeroBubbles({
  mood,
  complete = false,
}: {
  mood: HeroMood;
  /** Today's queue was answered to the end, not merely empty. */
  complete?: boolean;
}) {
  const { en, fa, eyes } = MOODS[mood];
  return (
    <div className="hero-art" data-study-complete={complete}>
      <svg
        key={mood}
        viewBox="0 0 480 346"
        data-mood={mood}
        aria-hidden="true"
        focusable="false"
      >
        <g className="hero-bubble hero-bubble-en">
          <path d="M84 8h148a76 76 0 0 1 76 76v28a76 76 0 0 1-76 76H98c-12 20-34 34-66 36 12-14 17-29 15-46A76 76 0 0 1 8 112V84A76 76 0 0 1 84 8Z" />
          <EyePair x={152} y={60} look={eyes} toward={1} />
          <text x="152" y="130" direction="ltr">
            {en}
          </text>
        </g>
        <g className="hero-bubble hero-bubble-fa">
          <path d="M286 158h112a72 72 0 0 1 72 72v12a72 72 0 0 1-34 61c-2 14 3 26 13 37-28-1-48-11-60-26H286a72 72 0 0 1-72-72v-12a72 72 0 0 1 72-72Z" />
          <EyePair x={342} y={211} look={eyes} toward={-1} />
          <text x="342" y="282" direction="rtl">
            {fa}
          </text>
        </g>
      </svg>
    </div>
  );
}
