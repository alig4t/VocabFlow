import type { ReactNode } from "react";

/**
 * The hero's line drawings, one per state of the day: a learner and their books
 * in ink, paper and the field's own yellow. All of it is our own inline SVG on
 * theme tokens (`.hero-drawing` in index.css), so it suits all three themes and
 * needs no image file. Every drawing uses a 400 × 320 stage with the floor at
 * y = 304, and is composed around the axis x = 200: the drawing stands in the
 * middle of the field, so a lopsided one looks misplaced. Shapes are paper
 * unless marked: `k` ink, `y` yellow, `n` line only.
 */

/** A sleeve: a paper stroke laid over a wider ink one. */
function Sleeve({ d, width = 25 }: { d: string; width?: number }) {
  return (
    <>
      <path className="n" d={d} strokeWidth={width + 6} />
      <path className="n paper" d={d} strokeWidth={width} />
    </>
  );
}

/** A trainer seen from the side, toe to the left, ankle at (0, 0). */
function Shoe({ at }: { at: string }) {
  return (
    <g transform={at}>
      <path d="M-13-5h26l3 21c0 4-2 6-6 6h-43c-5 0-6-5-4-9 3-6 10-7 16-9 5-2 8-5 8-9Z" />
      <path className="n" d="M-37 15h53M-10 6l6 4M-15 9l5 4" />
    </g>
  );
}

/** A closed book lying flat, spine to the right. */
function FlatBook({
  x,
  y,
  w,
  h,
  tone = "",
}: {
  x: number;
  y: number;
  w: number;
  h: number;
  tone?: "" | "k" | "y";
}) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d={`M5 3h${w - 12}v${h - 6}H5Z`} />
      <path
        className="n thin"
        d={`M6 ${h / 2 - 2}h${w - 30}M6 ${h / 2 + 3}h${w - 44}`}
      />
      <path
        className={tone}
        d={`M0 0h${w - 8}q8 0 8 8v${h - 16}q0 8-8 8H0v-5h${w - 24}q-5 0-5-5V${10}q0-5 5-5H0Z`}
      />
    </g>
  );
}

function Plant({ at }: { at: string }) {
  return (
    <g transform={at}>
      <path d="M0-34C-5-62-22-78-36-82c-2 20 8 40 32 50M0-34c-2-36 6-60 20-72 12 20 8 50-16 74M2-34c10-20 24-28 38-28-2 18-16 30-36 32" />
      <path
        className="n thin"
        d="M-2-36c-5-16-14-30-25-38M3-38c0-22 6-42 15-56M6-36c8-10 16-16 26-20"
      />
      <path className="k" d="M-20-34h42l-6 34h-30Z" />
    </g>
  );
}

/** The same shape on both sides of the axis. */
function Mirrored({ children }: { children: ReactNode }) {
  return (
    <>
      {children}
      <g transform="matrix(-1 0 0 1 400 0)">{children}</g>
    </>
  );
}

function Mug({ at }: { at: string }) {
  return (
    <g transform={at}>
      <path d="M0-29h34v22q0 7-7 7H7q-7 0-7-7Z" />
      <path className="n" d="M34-23h5q7 0 7 7t-7 7h-5" />
      <path className="n thin" d="M10-39c-5-7 5-10 0-18M23-39c-5-7 5-10 0-18" />
    </g>
  );
}

/** Sitting cross-legged, seen from the front. */
function CrossedLegs() {
  return (
    <>
      <path
        className="k"
        d="M200 226c38-4 74 8 96 32 12 14 6 32-12 35-28 5-56 6-84 4-28 2-56 1-84-4-18-3-24-21-12-35 22-24 58-36 96-32Z"
      />
      <path className="n cut" d="M146 256c22 0 40 6 54 16 14-10 32-16 54-16" />
      <Mirrored>
        <Shoe at="translate(236 282)" />
      </Mirrored>
    </>
  );
}

/** The reader's curls and face, without the eyes. */
function Head() {
  return (
    <>
      <path
        className="k"
        d="M148 100c-10-16-2-34 14-38 2-18 22-28 38-20 16-8 36 2 38 20 16 4 24 22 14 38 8 16-2 32-16 34h-72c-14-2-24-18-16-34Z"
      />
      <path d="M168 88c10 0 20-4 26-12 10 8 24 12 38 12v22c0 22-14 34-32 34s-32-12-32-34Z" />
      <circle cx="185" cy="104" r="12" />
      <circle cx="215" cy="104" r="12" />
      <path className="n" d="M197 103c2-2 4-2 6 0" />
    </>
  );
}

/** A tower of books to climb, and a new word growing out of the top one. */
function Tower() {
  return (
    <>
      <path className="n" d="M40 304h320" />
      <Mug at="translate(58 303)" />
      <Plant at="translate(334 303)" />

      <FlatBook x={110} y={271} w={180} h={32} tone="y" />
      <g transform="matrix(-1 0 0 1 400 0)">
        <FlatBook x={124} y={247} w={152} h={24} tone="k" />
      </g>
      <FlatBook x={116} y={218} w={168} h={29} />
      <g transform="matrix(-1 0 0 1 400 0)">
        <FlatBook x={130} y={195} w={140} h={23} tone="y" />
      </g>
      <FlatBook x={122} y={170} w={156} h={25} tone="k" />

      {/* The sprout. */}
      <path className="n" d="M200 126V46" />
      <Mirrored>
        <path d="M200 108c4-20 18-30 40-30-2 20-16 31-40 30Z" />
        <path className="y" d="M200 78c3-17 14-26 32-26-1 17-12 27-32 26Z" />
        <path
          className="n thin"
          d="M206 103c7-8 15-14 25-18M205 73c6-7 12-12 19-15"
        />
      </Mirrored>
      <path d="M200 52c-12-12-12-26 0-40 12 14 12 28 0 40Z" />
      <path className="n thin" d="M200 50V28" />

      {/* The open book it grows from. */}
      <path className="k" d="M108 120h184v49H108Z" />
      <Mirrored>
        <path d="M200 132c-16-16-46-22-84-18v46c38-4 68-2 84 9Z" />
        <path
          className="n thin"
          d="M130 126c22-1 40 3 54 11M130 137c22-1 40 3 54 11M130 148c16-1 28 1 38 5"
        />
      </Mirrored>

      <g transform="rotate(-12 80 112)">
        <path d="M54 92h52v40H54Z" />
        <text x="80" y="119" className="word">
          Aa
        </text>
      </g>
      <g transform="rotate(12 320 112)">
        <path className="y" d="M294 92h52v40h-52Z" />
        <text x="320" y="121" className="word fa">
          آ
        </text>
      </g>
      <Mirrored>
        <path className="n" d="M118 62l-9-9M134 48l-4-12M104 78l-12-4" />
      </Mirrored>
    </>
  );
}

/** Deep in a book that is bigger than its reader. */
function Reading() {
  return (
    <>
      <path className="n" d="M40 304h320" />
      <Plant at="translate(338 303)" />
      <FlatBook x={34} y={280} w={74} h={23} tone="y" />
      <Mug at="translate(52 279)" />

      <path d="M160 152c-10 28-8 60-4 88h88c4-28 6-60-4-88-18-12-62-12-80 0Z" />
      <CrossedLegs />

      {/* Head: everything below the glasses is behind the book. */}
      <Head />
      <path className="n" d="M186 107v3M214 107v3" />

      <Sleeve d="M160 168c-22 16-38 34-34 46 4 8 12 4 16-4" />
      <Sleeve d="M240 168c22 16 38 34 34 46-4 8-12 4-16-4" />
      <path d="M200 132c-20-12-44-16-72-14v82c28-2 52 2 72 14 20-12 44-16 72-14v-82c-28-2-52 2-72 14Z" />
      <path
        className="y"
        d="M200 140c-22-12-48-16-78-14v84c30-2 56 2 78 14 22-12 48-16 78-14v-84c-30-2-56 2-78 14Z"
      />
      <path className="k" d="M194 137h12v84h-12Z" />
      <text x="163" y="176" className="title">
        Aa
      </text>
      <text x="236" y="178" className="title fa">
        آ
      </text>
      <path d="M116 176c-6 0-8 5-4 8-5 2-5 8 0 9-3 3-2 8 3 8h14c6 0 9-4 9-10v-6c0-6-4-9-9-9Z" />
      <path d="M284 176c6 0 8 5 4 8 5 2 5 8 0 9 3 3 2 8-3 8h-14c-6 0-9-4-9-10v-6c0-6 4-9 9-9Z" />
    </>
  );
}

/** The same reader with the cup held high. */
function Cheering() {
  return (
    <>
      <path className="n" d="M70 304h260" />
      <Mirrored>
        <path className="n" d="M88 104l12 10M72 142h15M112 62l7 12" />
        <path className="k" d="M78 66l8 8-8 8-8-8Z" />
        <circle cx="62" cy="112" r="5" />
        <path className="y" d="M98 30l7 7-7 7-7-7Z" />
      </Mirrored>

      <Mirrored>
        <Sleeve d="M170 200c-34-4-54-34-44-70 6-24 24-44 44-56" width={22} />
      </Mirrored>
      <path d="M160 186c24-12 56-12 80 0 6 16 6 34 4 54h-88c-2-20-2-38 4-54Z" />
      <text x="200" y="222" className="sm" direction="ltr">
        A+
      </text>
      <CrossedLegs />

      <g transform="translate(0 36)">
        <Head />
        <path className="n" d="M180 106c2-5 8-5 10 0M210 106c2-5 8-5 10 0" />
        <path className="k" d="M189 123h22c-1 9-5 13-11 13s-10-4-11-13Z" />
      </g>

      <g transform="translate(200 0) scale(.9) translate(-200 -2)">
        <path className="y" d="M170 8h60c2 32-8 50-30 54-22-4-32-22-30-54Z" />
        <path
          className="n"
          d="M170 17h-15c-2 18 5 28 21 30M230 17h15c2 18-5 28-21 30"
        />
        <path className="k" d="M194 62h12l4 14h-20ZM178 76h44v11h-44Z" />
        <path d="M200 18l5 9 10 1-7 7 2 10-10-5-10 5 2-10-7-7 10-1Z" />
      </g>
      <Mirrored>
        <path d="M160 66c6-5 20-4 24 1 3 5 0 11-7 12-5 5-16 7-22 4-6-4-3-13 5-17Z" />
      </Mirrored>
    </>
  );
}

/** A full shelf, with one book stepping forward to be the first. */
function Shelf() {
  return (
    <>
      <path className="n" d="M40 304h320" />
      <path className="k" d="M84 40h232v264H84Z" />
      <path
        className="y"
        d="M96 52h208v72H96ZM96 136h208v72H96ZM96 220h208v72H96Z"
      />

      <Mirrored>
        <path d="M106 70h15v54h-15ZM121 62h20v62h-20Z" />
        <path className="k" d="M141 76h14v48h-14Z" />
        <path className="n thin" d="M110 78h7M110 84h7M126 72h10M126 114h10" />
        <path className="k" d="M106 148h18v60h-18Z" />
        <path d="M124 156h15v52h-15Z" />
        <path className="n thin" d="M128 164h7M128 170h7" />
      </Mirrored>
      <circle cx="200" cy="92" r="21" />
      <path className="n" d="M200 113v9M186 123h28" />
      <path
        className="n thin"
        d="M180 87c12 4 28 4 40 0M200 71c-9 13-9 29 0 42M200 71c9 13 9 29 0 42"
      />
      <FlatBook x={102} y={270} w={58} h={21} />
      <FlatBook x={106} y={252} w={50} h={18} tone="k" />
      <g transform="translate(272 291) scale(.56)">
        <Plant at="" />
      </g>

      {/* The one that steps forward. */}
      <path d="M158 168h92v138h-92Z" />
      <path className="y" d="M150 160h92v138h-92Z" />
      <path className="k" d="M150 160h15v138h-15Z" />
      <text x="203" y="222" className="title">
        Aa
      </text>
      <path className="n" d="M182 244h42M190 256h26" />
    </>
  );
}

/** Two ends of a cable that came apart. */
function Unplugged() {
  return (
    <>
      <path className="n" d="M40 304h320" />
      <path className="n" d="M200 122v-22M182 126l-10-18M218 126l10-18" />
      <path className="n" d="M200 198v22M182 194l-10 18M218 194l10 18" />
      <Mirrored>
        <path
          className="n"
          d="M102 160c-40 0-58 22-52 50 6 30 50 26 48-4-2-26-44-14-40 22 4 40 42 60 92 75"
        />
      </Mirrored>
      <path className="k" d="M102 146h14v28h-14Z" />
      <path className="y" d="M116 134h28q16 0 16 16v20q0 16-16 16h-28Z" />
      <path className="k" d="M160 146h18v7h-18ZM160 167h18v7h-18Z" />
      <path className="k" d="M284 146h14v28h-14Z" />
      <path d="M284 134h-40v52h40Z" />
      <path className="k" d="M234 130h12v60h-12Z" />
      <path className="n thin" d="M256 148h18M256 160h18M256 172h18" />
    </>
  );
}

const DRAWINGS = {
  /** Words are waiting, none answered yet. */
  start: Tower,
  /** Part of today's queue is answered. */
  reading: Reading,
  /** Nothing left for today. */
  done: Cheering,
  /** No book chosen yet. */
  empty: Shelf,
  /** Today's plan failed to load. */
  error: Unplugged,
} satisfies Record<string, () => ReactNode>;

export type HeroMood = keyof typeof DRAWINGS;

/** Decorative: the sheet beside it says the same thing in words. */
export function HeroArt({
  mood,
  complete = false,
}: {
  mood: HeroMood;
  /** Today's queue was answered to the end, not merely empty. */
  complete?: boolean;
}) {
  const Drawing = DRAWINGS[mood];
  return (
    <div className="hero-art" data-study-complete={complete}>
      <svg
        key={mood}
        className="hero-drawing"
        viewBox="0 0 400 320"
        aria-hidden="true"
        focusable="false"
      >
        <Drawing />
      </svg>
    </div>
  );
}
