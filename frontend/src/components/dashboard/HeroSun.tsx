import type { CSSProperties, ReactNode } from "react";
import { faNum } from "@/lib/format";

/**
 * The hero's illustration: the study day as a sun standing on the horizon. Its
 * rays are the day's progress, turning from paper to ink from right to left,
 * and its disc carries what is left. Flat shapes on theme tokens, no image file.
 *
 * Drawn on a 400 × 250 stage that CSS sizes as 20 × 12.5em, so the type on the
 * disc scales with it. The centre stands 54 units above the horizon.
 */
const CX = 200;
const CY = 196;
const RAYS = 33;
/** Degrees the fan spreads: the lowest rays just touch the horizon. */
const SPREAD = 206;

/** How many rays are ink. Never none once started, never all before the end. */
function filledRays(reviewed: number, planned: number) {
  if (planned <= 0 || reviewed <= 0) return 0;
  if (reviewed >= planned) return RAYS;
  return Math.min(
    RAYS - 1,
    Math.max(1, Math.round((reviewed / planned) * RAYS)),
  );
}

export function HeroSun({
  reviewed = 0,
  planned = 0,
  complete = false,
  children,
}: {
  reviewed?: number;
  /** Everything today holds, answered or not; 0 means there is no progress. */
  planned?: number;
  /** Today's queue was answered to the end, not merely empty. */
  complete?: boolean;
  /** What stands on the disc. */
  children?: ReactNode;
}) {
  const filled = filledRays(reviewed, planned);
  const progress =
    planned > 0 ? Math.min(100, Math.max(0, (reviewed / planned) * 100)) : 0;
  return (
    <div className="hero-art" data-study-complete={complete}>
      <div className="hero-sun">
        <svg viewBox="0 0 400 250" aria-hidden="true" focusable="false">
          <defs>
            {/* The light stops a little below the horizon, behind the sheet. */}
            <clipPath id="hero-sky">
              <rect x="-2000" y="-2000" width="4400" height="2290" />
            </clipPath>
          </defs>
          <g className="hero-light" clipPath="url(#hero-sky)">
            <circle cx={CX} cy={CY} r="470" />
            <circle cx={CX} cy={CY} r="340" />
            <circle cx={CX} cy={CY} r="232" />
          </g>
          <g transform={`translate(${CX} ${CY})`}>
            {Array.from({ length: RAYS }, (_, i) => (
              <g
                key={i}
                transform={`rotate(${SPREAD / 2 - (i * SPREAD) / (RAYS - 1)})`}
              >
                <line
                  className="hero-ray"
                  data-filled={i < filled}
                  y1={-143}
                  y2={i % 2 ? -168 : -188}
                  style={{ "--ray": i } as CSSProperties}
                />
              </g>
            ))}
            <circle className="hero-disc" r="122" />
          </g>
        </svg>
        <div className="hero-disc-text">{children}</div>
        {planned > 0 && (
          <div
            className="sr-only"
            role="progressbar"
            aria-label="پیشرفت مطالعه امروز"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(progress)}
            aria-valuetext={`${faNum(reviewed)} از ${faNum(planned)} واژه مرور شده`}
          />
        )}
      </div>
    </div>
  );
}
