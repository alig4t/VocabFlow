import type { ReactNode } from "react";

/**
 * The hero's line drawings, one per state of the day: a learner and their books
 * in ink, paper and the field's own yellow. All of it is our own inline SVG on
 * theme tokens (`.hero-drawing` in index.css), so it suits all three themes and
 * needs no image file. Every drawing uses a 400 × 320 stage with the floor at
 * y = 304. Shapes are paper unless marked: `k` ink, `y` yellow, `n` line only.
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

/** Walking home with more books than arms. */
function Carrying() {
  return (
    <>
      <path className="n" d="M78 304h262" />
      {/* Loose pages in the wind. */}
      <g transform="rotate(-14 330 92)">
        <path d="M304 72h46v36h-46Z" />
        <text x="327" y="97" className="word">
          Aa
        </text>
      </g>
      <g transform="rotate(16 336 168)">
        <path className="y" d="M316 152h38v30h-38Z" />
        <path className="n thin" d="M323 162h24M323 170h16" />
      </g>
      <path
        className="n thin"
        d="M286 128c10-4 20-3 28 3M292 196c8-3 14-3 20 0"
      />

      <path
        className="k"
        d="M236 200h40c2 16 12 26 28 34l30 12-10 28c-32-4-60-14-76-34Z"
      />
      <Shoe at="translate(326 262) rotate(-62)" />
      <path
        className="k"
        d="M222 198h52c-6 30-30 48-42 64l-16 26-31-5c2-32 14-58 37-85Z"
      />
      <Shoe at="translate(200 284) rotate(4)" />

      {/* Neck, head and hair. */}
      <path d="M236 100v24c8 8 20 6 26-2v-26Z" />
      <path d="M224 62c-3 7-3 12-4 16l-9 13c-1 2 1 4 5 4l1 6-1 4 3 3c0 8 4 11 14 9 12-1 22-8 26-20l4-34Z" />
      <path
        className="k"
        d="M221 72c-7-16 5-30 24-30 24 0 36 16 33 36-2 16-10 28-20 32 2-8 0-14-4-17 0-10-12-12-13-2-4-4-5-10-3-15-7 2-13 1-17-4Z"
      />
      <circle className="k" cx="275" cy="42" r="16" />
      <path className="n" d="M226 80v4M221 102c3 2 6 1 8-1" />
      <path className="n thin" d="M224 73c3-2 6-2 8 0" />

      {/* Jumper. */}
      <path d="M226 124c12-6 32-7 42 2 12 12 14 46 9 79h-56c-6-28-6-60 5-81Z" />
      <path className="n" d="M221 194h57" />

      <FlatBook x={104} y={158} w={104} h={26} />
      <FlatBook x={112} y={140} w={92} h={18} tone="k" />
      <FlatBook x={100} y={112} w={102} h={28} tone="y" />
      <FlatBook x={114} y={95} w={86} h={17} />
      <FlatBook x={106} y={73} w={94} h={22} tone="k" />
      <g transform="rotate(-7 150 66)">
        <FlatBook x={112} y={50} w={80} h={19} tone="y" />
      </g>

      <Sleeve d="M256 142c8 34 2 56-20 58h-38" />
      <path d="M197 188c-10-3-24-2-34-1-5 1-5 7 0 8-4 1-4 7 1 8 1 4 5 5 9 5 9 2 17 2 24 0Z" />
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
      <path d="M52 250h34v22q0 7-7 7H59q-7 0-7-7Z" />
      <path className="n" d="M86 256h5q7 0 7 7t-7 7h-5" />
      <path
        className="n thin"
        d="M62 240c-5-7 5-10 0-18M75 240c-5-7 5-10 0-18"
      />

      <path d="M160 152c-10 28-8 60-4 88h88c4-28 6-60-4-88-18-12-62-12-80 0Z" />
      <path
        className="k"
        d="M200 226c38-4 74 8 96 32 12 14 6 32-12 35-28 5-56 6-84 4-28 2-56 1-84-4-18-3-24-21-12-35 22-24 58-36 96-32Z"
      />
      <path className="n cut" d="M146 256c22 0 40 6 54 16 14-10 32-16 54-16" />
      <Shoe at="translate(236 282)" />
      <g transform="matrix(-1 0 0 1 400 0)">
        <Shoe at="translate(236 282)" />
      </g>

      {/* Head: everything below the glasses is behind the book. */}
      <path
        className="k"
        d="M148 100c-10-16-2-34 14-38 2-18 22-28 38-20 16-8 36 2 38 20 16 4 24 22 14 38 8 16-2 32-16 34h-72c-14-2-24-18-16-34Z"
      />
      <path d="M168 88c10 0 20-4 26-12 10 8 24 12 38 12v22c0 22-14 34-32 34s-32-12-32-34Z" />
      <circle cx="185" cy="104" r="12" />
      <circle cx="215" cy="104" r="12" />
      <path className="n" d="M197 103c2-2 4-2 6 0M186 107v3M214 107v3" />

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

/** A jump with the cup held high. */
function Cheering() {
  return (
    <>
      <path className="k" d="M150 304h100" />
      <path className="n thin" d="M130 304h-16M270 304h16" />
      <path
        className="n"
        d="M96 92l10 12M310 84l-12 14M76 150h14M324 150h-14"
      />
      <path className="k" d="M112 48l8 8-8 8-8-8Z" />
      <path d="M294 40l8 8-8 8-8-8Z" />
      <circle cx="88" cy="120" r="5" />
      <circle className="k" cx="318" cy="118" r="5" />

      <path
        className="k"
        d="M168 212h36c2 20-8 34-20 46l-14 22-28-12c4-20 16-34 26-56Z"
      />
      <Shoe at="translate(154 276) rotate(20)" />
      <path
        className="k"
        d="M192 212h40c2 10 8 17 18 18l34-6 6 30c-20 10-46 14-62 6-22-10-34-30-36-54Z"
      />
      <g transform="translate(292 238) rotate(-78) scale(-1 1)">
        <Shoe at="" />
      </g>

      <Sleeve d="M180 184c-24-8-34-24-34-44 0-22 10-42 28-58" width={21} />
      <Sleeve d="M220 184c24-8 34-24 34-44 0-22-10-42-28-58" width={21} />
      <path d="M188 150v18c7 8 17 8 24 0v-18Z" />
      <path d="M170 170c18-8 42-8 60 0 4 14 4 28 2 42h-64c-2-14-2-28 2-42Z" />
      <path className="n" d="M168 203h64" />
      <path d="M178 108h44v24c0 16-9 27-22 27s-22-11-22-27Z" />
      <path
        className="k"
        d="M176 128c-8-24 4-40 26-40 22 0 32 16 22 40-1-8-4-12-9-14-11 3-22 2-29-2-5 3-9 8-10 16Z"
      />
      <path
        className="n"
        d="M188 127c2-3 5-3 7 0M205 127c2-3 5-3 7 0M200 128l-3 8h4"
      />
      <path className="k" d="M192 142h16c-1 6-4 9-8 9s-7-3-8-9Z" />

      <g transform="translate(200 0) scale(.86) translate(-200 2)">
        <path className="y" d="M170 8h60c2 32-8 50-30 54-22-4-32-22-30-54Z" />
        <path
          className="n"
          d="M170 17h-15c-2 18 5 28 21 30M230 17h15c2 18-5 28-21 30"
        />
        <path className="k" d="M194 62h12l4 14h-20ZM178 76h44v11h-44Z" />
        <path d="M200 18l5 9 10 1-7 7 2 10-10-5-10 5 2-10-7-7 10-1Z" />
      </g>
      <path d="M164 66c6-4 20-3 24 2 3 5 0 11-7 12-5 4-16 6-22 3-6-4-3-13 5-17ZM236 66c-6-4-20-3-24 2-3 5 0 11 7 12 5 4 16 6 22 3 6-4 3-13-5-17Z" />
    </>
  );
}

/** A shelf to choose the first book from. */
function Shelf() {
  return (
    <>
      <path className="n" d="M50 304h300" />
      <path className="k" d="M296 48l28 14v242h-28Z" />
      <path d="M104 48h192v256H104Z" />
      <path
        className="y"
        d="M116 60h168v72H116ZM116 144h168v72H116ZM116 228h168v64H116Z"
      />
      <path d="M126 76h16v56h-16ZM142 68h20v64h-20Z" />
      <path className="k" d="M162 82h14v50h-14Z" />
      <path d="M180 86l15-5 15 48-10 3h-5Z" />
      <path className="n thin" d="M130 84h8M130 90h8M147 78h10M147 122h10" />
      <circle cx="250" cy="98" r="20" />
      <path className="n" d="M250 118v8M238 130h24M268 82c12 14 6 36-12 40" />
      <path
        className="n thin"
        d="M232 92c10 4 26 4 36 0M250 78c-8 12-8 28 0 40"
      />

      <path className="k" d="M126 158h18v58h-18Z" />
      <path d="M144 150h22v66h-22Z" />
      <path className="n thin" d="M150 160h10M150 166h10M150 206h10" />
      <path className="n dash" d="M172 156h24v59h-24Z" />
      <path d="M202 164h16v52h-16Z" />
      <path className="k" d="M218 152h20v64h-20Z" />
      <path d="M246 164l16-4 12 52-10 4h-6Z" />

      <FlatBook x={126} y={270} w={74} h={22} />
      <FlatBook x={130} y={252} w={66} h={18} tone="k" />
      <g transform="translate(244 292) scale(.58)">
        <Plant at="" />
      </g>

      {/* The one that is pulled out. */}
      <g transform="rotate(-9 90 250)">
        <path d="M58 206h60v92H58Z" />
        <path className="y" d="M50 200h60v94H50Z" />
        <path className="k" d="M50 200h11v94H50Z" />
        <text x="85" y="250" className="title sm">
          Aa
        </text>
      </g>
      <path className="n" d="M60 178l-6-12M80 172v-14M100 174l6-12" />
    </>
  );
}

/** The lamp came unplugged. */
function Unplugged() {
  return (
    <>
      <path className="n" d="M40 304h320" />
      <path d="M288 168h52v62h-52Z" />
      <circle className="k" cx="304" cy="199" r="4" />
      <circle className="k" cx="324" cy="199" r="4" />
      <path className="n" d="M250 172l-4 10M262 196h10M250 218l-4-10" />

      <path
        className="n"
        d="M150 292c40 18 76 6 70-22-4-22-46-14-42-44 2-14 14-26 20-27"
      />
      <g transform="translate(200 198) rotate(-6)">
        <path className="k" d="M0-14h12q12 0 12 14T12 14H0Z" />
        <path className="n" d="M24-7h12M24 7h12" />
      </g>

      <path className="n" d="M118 286l-34-88 72-66" strokeWidth="9" />
      <path className="n gold" d="M118 286l-34-88 72-66" strokeWidth="3" />
      <circle cx="84" cy="198" r="9" />
      <path d="M78 286h80q10 0 10 9v9H68v-9q0-9 10-9Z" className="k" />
      <path d="M132 112c10-22 42-30 62-12l-50 66c-18-12-22-36-12-54Z" />
      <path className="k" d="M194 100l8 8-50 66-8-8Z" />
      <circle cx="140" cy="106" r="8" className="y" />
    </>
  );
}

const DRAWINGS = {
  /** Words are waiting, none answered yet. */
  start: Carrying,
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
