/**
 * The hero's illustrations, one per state of the day. To change one, replace
 * its file in `public/doodles` under the same name; for another format or name,
 * edit the path here. Nothing else depends on them: any size or aspect ratio
 * fits, but the background must be transparent, because it sits on the yellow
 * of all three themes.
 */
const DOODLES = {
  /** Words are waiting, none answered yet. */
  start: "/doodles/start.svg",
  /** Part of today's queue is answered. */
  reading: "/doodles/reading.svg",
  /** Nothing left for today. */
  done: "/doodles/done.svg",
  /** No book chosen yet. */
  empty: "/doodles/empty.svg",
  /** Today's plan failed to load. */
  error: "/doodles/error.svg",
} as const;

export type HeroDoodleName = keyof typeof DOODLES;

/** Decorative: the sheet beside it says the same thing in words. */
export function HeroDoodle({
  name,
  complete = false,
}: {
  name: HeroDoodleName;
  /** Today's queue was answered to the end, not merely empty. */
  complete?: boolean;
}) {
  return (
    <div className="hero-art" data-study-complete={complete}>
      <img key={name} src={DOODLES[name]} alt="" draggable={false} />
    </div>
  );
}
