import { useCallback, useId, useLayoutEffect, useRef } from "react";
import styles from "./Doodle.module.css";

function Wordmark({ compact }: { compact: boolean }) {
  return (
    <g data-letters="" className={compact ? undefined : styles.letters}>
      <path
        fill="var(--blue)"
        d="M172 83l-11 5c-3-7-8-11-16-11-8 0-14 4-14 11 0 6 5 9 17 13 15 4 26 10 26 25 0 15-12 25-28 25-15 0-26-9-30-22l12-5c3 10 9 15 18 15 9 0 15-5 15-12 0-7-5-10-18-14-17-5-25-12-25-24 0-14 12-24 27-24 13 0 23 7 27 18Z"
      />
      <path
        fill="var(--red)"
        d="M182 67h13v31c4-6 11-9 18-9 14 0 22 9 22 24v36h-13v-34c0-10-4-15-12-15-9 0-15 8-15 17v32h-13Z"
      />
      <path
        fill="var(--gold)"
        d="M245 91h13v34c0 10 4 15 12 15 9 0 15-8 15-17V91h13v58h-12v-8c-4 7-11 10-19 10-14 0-22-9-22-24Z"
      />
      <path fill="var(--blue)" d="M309 67h13v48l22-24h16l-22 24 23 34h-16l-16-25-7 8v17h-13Z" />
      <path
        fill="var(--green)"
        d="M366 91h13v34c0 10 4 15 12 15 9 0 15-8 15-17V91h13v58h-12v-8c-4 7-11 10-19 10-14 0-22-9-22-24Z"
      />
      <path
        fill="var(--red)"
        d="M430 91h12v9c4-7 10-11 18-11 3 0 5 0 7 1l-4 12c-2-1-4-1-6-1-8 0-14 8-14 17v31h-13Z"
      />
      <ellipse cx="493" cy="120" rx="24" ry="25" fill="none" stroke="var(--blue)" strokeWidth="12" />
      <path fill="var(--green)" d="M522 91h14l16 42 16-42h14l-24 58h-12Z" />
    </g>
  );
}

function Sky() {
  return (
    <g className={styles.sky}>
      <g className={styles.day} transform="translate(-8 -5)" fill="#ffc543">
        <circle cx="132" cy="45" r="21" />
        <path
          d="M132 16V9m-21 15-5-5m47 5 5-5m-56 26h-7m67 0h7"
          stroke="#ffb524"
          strokeWidth="3.5"
          strokeLinecap="round"
        />
      </g>
      <g className={styles.night} transform="translate(-5 -5)" fill="#ffe49c">
        <path d="M143 19a23 23 0 1 0 11 34 20 20 0 0 1-11-34Z" />
        <path d="m166 20 2 6 6 2-6 2-2 6-2-6-6-2 6-2Zm-64 9 1 4 4 1-4 1-1 4-1-4-4-1 4-1Zm438-15 2 7 7 2-7 2-2 7-2-7-7-2 7-2Z" />
        <circle cx="263" cy="16" r="2" />
        <circle cx="51" cy="62" r="2.5" />
        <circle cx="508" cy="37" r="2.5" />
      </g>
      <g className={styles.clouds} fill="var(--cloud)">
        <path d="M67 57q1-14 15-12c7-26 37-18 38 1q16-2 16 11Z" />
        <path d="M472 73q3-14 18-10c4-17 20-21 31-12 13-34 57-24 58 7q16-3 20 15Z" />
        <path d="M188 44q1-12 15-11c5-22 36-20 39 2q12-1 14 9Z" />
      </g>
      <path
        d="M2 69q7-3 11 3 1-7 9-8M597 39q6-3 10 2 2-7 8-7m48 42q6-1 9 5 4-6 10-4"
        stroke="var(--ink)"
        strokeWidth="2.6"
        strokeLinecap="round"
        fill="none"
      />
    </g>
  );
}

function Waterfront() {
  return (
    <g>
      <g transform="translate(-10)">
        <path fill="var(--haze)" d="M10 140q16-36 48-36 38-40 55-10 6 12-3 46Z" />
        <g fill="none" stroke="var(--bridge)">
          <path d="M9 125Q30 113 38 90q30 62 59-22 5 24 17 33" strokeWidth="3" />
          <path
            d="M21 116v14m8-24v24m18-25v25m9-17v17m9-14v14m9-18v18m9-28v28m7-45v45m16-40v40"
            strokeWidth="1.8"
          />
          <path d="M38 86v61m59-84v84" strokeWidth="6" />
          <path d="M10 131h102" strokeWidth="5" />
        </g>
        <path fill="var(--green)" d="M3 150q0-17 12-18 1-15 12-14 14 1 13 18 18 1 19 14Z" />
        <path fill="var(--foliage)" d="M17 150q14-20 36-5 8-23 22-11 4-22 21-13 13 7 15 29Z" />
      </g>
      <g transform="translate(26)">
        <path fill="var(--haze)" d="M559 150q0-30 10-30h9V92h10V77h18v73Zm46 0V96h11V85h20v37h16v28Z" />
        <path fill="var(--tower)" d="M586 148V90q0-31 12-31t12 31v58Z" />
        <path fill="var(--shade)" d="M598 59q12 0 12 31v58h-12Z" />
        <path fill="var(--tower)" d="m612 136 16-86 16 86Z" />
        <path fill="var(--shade)" d="M628 50v86h16Z" />
        <path fill="var(--shade)" d="M564 149v-17h13v-21h15v38Z" />
        <path fill="var(--tower)" d="M600 149v-46h17v46Z" />
        <path
          d="M592 80h3m-3 8h3m-3 8h3m-12 22h3m-3 8h3m20-14h5m-5 8h5m-5 8h5"
          stroke="var(--windows)"
          strokeWidth="3.5"
        />
        <path fill="var(--green)" d="M586 150q2-19 25-14 9-31 29-21 12-26 27-1 7 15-5 36Z" />
        <path fill="var(--foliage)" d="M612 150q10-19 28-15 7-13 19-4 13-7 20 19Z" />
      </g>
      <g fill="none" stroke="var(--water)" strokeWidth="4" strokeLinecap="round">
        <path d="M-5 151h104M586 151h117" />
        <g className={styles.ripples}>
          <path d="M13 161h52m15 0h35M572 161h47m20 0h43" />
          <path d="M47 171h58M601 171h53" />
          <path d="M127 161h16m407 0h10M91 180h34m462 0h28" opacity=".6" />
        </g>
      </g>
    </g>
  );
}

const flightPath =
  "M230 69C288 69 320 18 363 18C400 18 398 56 375 56C359 56 353 35 376 33C401 33 416 46 450 26";

export default function Doodle({ compact = false }: { compact?: boolean }) {
  const maskId = useId();
  const plane = useRef<SVGGElement>(null);
  const trail = useRef<SVGPathElement>(null);
  const mask = useRef<SVGPathElement>(null);
  const frame = useRef<number>();

  const fly = useCallback(() => {
    const paper = plane.current;
    const line = trail.current;
    const reveal = mask.current;
    if (!paper || !line || !reveal || frame.current !== undefined) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (reduced.matches || !line.getTotalLength) return;
    const length = line.getTotalLength();
    if (!length) return;
    const start = performance.now();

    // Look slightly ahead along the loop so the plane banks into each turn.
    const draw = (now: number) => {
      const t = reduced.matches ? 1 : Math.min(1, Math.max(0, now - start) / 1750);
      const distance = length * (t + 0.1 * Math.sin(Math.PI * t));
      const at = line.getPointAtLength(distance);
      const next = line.getPointAtLength(Math.min(length, distance + 16));
      const heading = t === 1 ? -30 : (Math.atan2(next.y - at.y, next.x - at.x) * 180) / Math.PI;
      const scale = 0.53 + 0.47 * Math.min(1, t * 4) - 0.26 * Math.sin(Math.PI * t);
      paper.setAttribute("transform", `translate(${at.x} ${at.y}) rotate(${heading + 30}) scale(${scale})`);
      reveal.setAttribute("stroke-dasharray", `${Math.max(0, distance - 8)} ${length}`);
      frame.current = t < 1 ? requestAnimationFrame(draw) : undefined;
    };
    draw(start);
  }, []);

  useLayoutEffect(() => {
    if (!compact) fly();
    return () => {
      if (frame.current !== undefined) cancelAnimationFrame(frame.current);
      frame.current = undefined;
    };
  }, [compact, fly]);

  return (
    <svg
      className={styles.logo}
      viewBox={compact ? "113 62 472 92" : "-10 0 718 188"}
      role="img"
      aria-label="Shukurov"
      onPointerEnter={compact ? undefined : fly}
      xmlns="http://www.w3.org/2000/svg"
    >
      {!compact && (
        <>
          <Sky />
          <Waterfront />
          <mask id={maskId} maskUnits="userSpaceOnUse" x="210" y="0" width="260" height="80">
            <path ref={mask} d={flightPath} stroke="white" strokeWidth="6" fill="none" />
          </mask>
          <path
            ref={trail}
            d={flightPath}
            mask={`url(#${maskId})`}
            stroke="var(--trail)"
            strokeWidth="2.5"
            strokeDasharray="4 8"
            strokeLinecap="round"
            fill="none"
          />
        </>
      )}
      <Wordmark compact={compact} />
      {!compact && (
        <g ref={plane} transform="translate(450 26)">
          <path fill="#3775e8" d="m-11-5 47-16-23 38-7-14Z" />
          <path fill="#83b6ff" d="m-11-5 47-16-36 21Z" />
          <path fill="#214ea9" d="m0 0 1 13 8-5-3-5 30-24Z" />
          <path fill="#b3d5ff" d="m0 0 1 13 5-10 30-24Z" />
        </g>
      )}
    </svg>
  );
}
