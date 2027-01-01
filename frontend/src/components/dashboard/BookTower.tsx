import type { CSSProperties } from "react";

interface Book {
  x: number;
  w: number;
  h: number;
  tone: "ink" | "paper" | "coral" | "sky";
  /** Which way round it lies: spine towards us, or the page edge. */
  face: "spine" | "pages";
  flip?: boolean;
}

/** Bottom to top. Uneven on purpose: a pile somebody is really reading. */
const BOOKS: Book[] = [
  { x: 22, w: 156, h: 21, tone: "ink", face: "spine" },
  { x: 36, w: 138, h: 18, tone: "coral", face: "pages" },
  { x: 26, w: 140, h: 20, tone: "paper", face: "spine", flip: true },
  { x: 42, w: 128, h: 16, tone: "sky", face: "pages", flip: true },
  { x: 32, w: 136, h: 20, tone: "coral", face: "spine" },
  { x: 44, w: 118, h: 16, tone: "ink", face: "pages" },
];

// Whole class names: Tailwind drops component classes it can't find in source.
const TONES: Record<Book["tone"], string> = {
  ink: "tower-ink",
  paper: "tower-paper",
  coral: "tower-coral",
  sky: "tower-sky",
};

const BASE = 320;
const FIRST = 2;

/** How many books the pile has for today's progress (0–1). */
function pileSize(progress: number, done: boolean): number {
  if (done) return BOOKS.length;
  // The last book is only ever earned by finishing.
  return Math.min(
    BOOKS.length - 1,
    FIRST + Math.floor(progress * (BOOKS.length - FIRST)),
  );
}

function BookShape({ book, y }: { book: Book; y: number }) {
  const { x, w, h, face, flip, tone } = book;
  const r = x + w;
  return (
    <g transform={flip ? `translate(${2 * x + w} 0) scale(-1 1)` : undefined}>
      <path
        className={`${TONES[tone]} tower-line`}
        d={`M${r} ${y}H${x + 7}a7 ${h / 2} 0 0 0 0 ${h}H${r}${face === "spine" ? "a2 2 0 0 0 2-2" + `V${y + 2}a2 2 0 0 0-2-2Z` : ""}`}
      />
      {face === "spine" ? (
        <path
          className={tone === "paper" ? "tower-mark-ink" : "tower-mark-paper"}
          d={`M${x + 22} ${y + 1.5}v${h - 3}M${x + 28} ${y + 1.5}v${h - 3}M${r - 20} ${y + 1.5}v${h - 3}M${x + 52} ${y + h / 2}h34`}
        />
      ) : (
        <>
          <path
            className="tower-paper tower-line"
            d={`M${r - 5} ${y + 3.5}H${x + 13}a5 ${h / 2 - 3.5} 0 0 0 0 ${h - 7}H${r - 5}Z`}
          />
          <path
            className="tower-mark-ink tower-faint"
            d={`M${x + 20} ${y + h / 2 - 1.5}H${r - 9}M${x + 34} ${y + h / 2 + 2}H${r - 5}`}
          />
        </>
      )}
    </g>
  );
}

const STAR =
  "M0-15c1.6 0 2.5 1.2 3.2 2.8l2.6 6 6.5.7c3.4.4 4.3 3.3 1.9 5.6l-4.8 4.4 1.3 6.4c.7 3.4-1.8 5.1-4.7 3.4L0 11l-6 3.3c-2.9 1.7-5.4 0-4.7-3.4l1.3-6.4-4.8-4.4c-2.4-2.3-1.5-5.2 1.9-5.6l6.5-.7 2.6-6C-2.5-13.8-1.6-15 0-15Z";

/** Cross-legged, nose in a book. Origin is the seat, drawn upwards. */
function Reader({ cheering }: { cheering: boolean }) {
  return (
    <g>
      {/* Legs: a far shin tucked behind the near one. */}
      <path
        className="tower-limb tower-limb-edge"
        d="M-13-24-43-12 8-8M13-24 43-12-8-8"
      />
      <path
        className="tower-limb tower-limb-ink"
        d="M13-24 43-12-8-8M-13-24-43-12 8-8"
      />
      <path className="tower-crease" d="M-37-17 6-15" />
      <path
        className="tower-coral tower-line"
        d="M7-15h9c6 0 11 4 12 9 .4 3-1 5-4 5H7c-3 0-5-2-5-6s2-8 5-8ZM-7-15h-9c-6 0-11 4-12 9-.4 3 1 5 4 5h17c3 0 5-2 5-6s-2-8-5-8Z"
      />
      {/* Jumper */}
      <path
        className="tower-paper tower-line"
        d="M-9-80c-9 1-15 6-16 15l-2 37c0 5 3 8 8 8h38c5 0 8-3 8-8l-2-37c-1-9-7-14-16-15Z"
      />
      <path
        className="tower-stripe"
        d="M-24.5-62h49M-25.5-51h51M-26.5-40h53M-27-29h54"
      />
      {/* Neck, head, hair */}
      <path className="tower-skin tower-line" d="M-6-90v9c2 5 10 5 12 0v-9" />
      <circle className="tower-ink tower-line" cx="9" cy="-125" r="8.5" />
      <path
        className="tower-ink tower-line"
        d="M-20-97c-3-20 6-29 20-29s23 9 20 29c-1 5-3 8-6 9h-28c-3-1-5-4-6-9Z"
      />
      <path
        className="tower-skin tower-line"
        d="M-15-103c6 0 12-3 15-9 3 6 9 9 15 9 1 12-5 20-15 20s-16-8-15-20Z"
      />
      <path
        className="tower-face"
        d="M-9-97c1.5 2 4.5 2 6 0M3-97c1.5 2 4.5 2 6 0M-3-89.5c2 1.800 4 1.800 6 0"
      />
      <path
        className="tower-glasses"
        d="M-11.5-97a5 5 0 1 0 10 0 5 5 0 1 0-10 0M1.5-97a5 5 0 1 0 10 0 5 5 0 1 0-10 0M-1.5-98h3"
      />
      {/* Far arm, or the one holding up the star */}
      {cheering ? (
        <g>
          <path className="tower-arm-edge" d="M20-70 38-88 42-114" />
          <path className="tower-arm" d="M20-70 38-88 42-114" />
          <circle className="tower-skin tower-line" cx="42" cy="-118" r="5.5" />
        </g>
      ) : (
        <>
          <path className="tower-arm-edge" d="M20-68 33-50 22-41" />
          <path className="tower-arm" d="M20-68 33-50 22-41" />
        </>
      )}
      <path className="tower-arm-edge" d="M-20-68-33-50-22-41" />
      <path className="tower-arm" d="M-20-68-33-50-22-41" />
      {/* The open book, cover towards us */}
      <path
        className="tower-paper tower-line"
        d="M0-60c-7-6-17-7-25-5v26h50v-26c-8-2-18-1-25 5Z"
      />
      <path
        className="tower-gold tower-line"
        d="M0-55c-7-5-17-7-28-5v27c11-2 21 0 28 5 7-5 17-7 28-5v-27c-11-2-21 0-28 5Z"
      />
      <path className="tower-line-only" d="M0-55v27" />
      <path
        className="tower-mark-ink"
        d="M-20-49c4-.5 8 0 12 1.5M8-47.5c4-1.5 8-2 12-1.5"
      />
      <circle className="tower-skin tower-line" cx="-27" cy="-41" r="5" />
      {!cheering && (
        <circle className="tower-skin tower-line" cx="27" cy="-41" r="5" />
      )}
    </g>
  );
}

interface BookTowerProps {
  /** Share of today's queue already answered, 0–1. */
  progress: number;
  /** Today's queue is finished. `celebrate` only when something was studied. */
  done?: boolean;
  celebrate?: boolean;
}

/**
 * Today's work as a pile of books: every stretch of the queue adds one, the
 * reader rides up on it, and finishing puts the star in their hand. Decorative;
 * the progress bar it stands on carries the numbers.
 */
export function BookTower({
  progress,
  done = false,
  celebrate = false,
}: BookTowerProps) {
  const count = pileSize(progress, done && celebrate);
  const pile = BOOKS.slice(0, count);
  const seat = BASE - pile.reduce((sum, book) => sum + book.h, 0);
  const holdsStar = done && celebrate;
  let y = BASE;

  return (
    <svg
      viewBox="0 0 200 322"
      className="book-tower"
      aria-hidden="true"
      focusable="false"
    >
      <circle className="tower-halo" cx="100" cy="190" r="96" />
      {!holdsStar && (
        <path
          className="tower-trail"
          d="M104 62c34 18 52 44 22 66s-58 40-26 78"
        />
      )}
      <path
        className="tower-spark"
        d="M30 92v12M24 98h12M176 150v10M171 155h10M22 196v8M18 200h8"
      />
      {!holdsStar && (
        <g transform="translate(100 38)">
          <path className="tower-star tower-line tower-float" d={STAR} />
        </g>
      )}
      {pile.map((book, i) => {
        y -= book.h;
        return (
          <g
            key={i}
            className="tower-drop"
            style={{ animationDelay: `${i * 70}ms` } as CSSProperties}
          >
            <BookShape book={book} y={y} />
          </g>
        );
      })}
      <g
        className="tower-seat"
        style={{ transform: `translate(100px, ${seat}px)` }}
      >
        <g
          className="tower-drop"
          style={{ animationDelay: `${count * 70}ms` } as CSSProperties}
        >
          <Reader cheering={holdsStar} />
          {holdsStar && (
            <g transform="translate(44 -138)">
              <g className="tower-won" data-study-complete="true">
                <path className="tower-star tower-line" d={STAR} />
              </g>
            </g>
          )}
        </g>
      </g>
    </svg>
  );
}
