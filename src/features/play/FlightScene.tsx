import { memo, type RefObject } from "react";
import { deliveries, Flight, laneY } from "./flight";

function Bridge() {
  return (
    <g fill="none" stroke="var(--pier)" strokeLinejoin="round">
      <path d="M-80 336Q9 323 65 235Q150 350 253 235Q304 318 395 336" strokeWidth="4" />
      {[65, 253].map((x) => (
        <g key={x} transform={"translate(" + x + " 0)"}>
          <path d="M-7 360v-128m14 128v-128" strokeWidth="5" />
          <path d="M-7 242h14m-14 17h14m-14 17h14m-14 17h14m-14 17h14m-14 17h14" strokeWidth="4" />
          <path d="M-14 366v-15h28v15" fill="var(--pier)" />
        </g>
      ))}
      {[
        [3, 298],
        [16, 289],
        [30, 276],
        [44, 263],
        [83, 257],
        [99, 273],
        [115, 284],
        [131, 290],
        [147, 292],
        [163, 292],
        [179, 289],
        [195, 284],
        [211, 274],
        [227, 261],
        [274, 265],
        [288, 282],
        [302, 295],
        [316, 306],
        [330, 315],
      ].map(([x, y]) => (
        <path key={x} d={"M" + x + " " + y + "V330"} strokeWidth="1.8" />
      ))}
      <path d="M-75 331H375" strokeWidth="7" />
    </g>
  );
}

function City() {
  return (
    <g>
      <path
        fill="var(--blocks)"
        d="M0 365v-43h28v-38h35v55h12v-38h30v-36h21v27h12v-41h27v72h33v-17h22v18h15v-33h38v-37h34v111Z"
      />
      <rect x="53" y="227" width="39" height="155" rx="20" fill="var(--building)" />
      <path d="M72 227q20 0 20 25v108H72Z" fill="var(--shadow-block)" />
      <path fill="var(--building)" d="m173 360 28-161 28 161Z" />
      <path fill="var(--shadow-block)" d="M201 213v146h28Z" />
      <path
        fill="var(--building)"
        d="M2 364v-52h37v-18h22v70Zm75 0v-64h42v22h34v-22h27v64Zm151 0v-44h44v-12h27v56Z"
      />
      <path
        stroke="var(--glow)"
        strokeWidth="4"
        strokeDasharray="5 7"
        d="M63 251v29m9-29v41M17 323v32m11-32v32m58-40v28m12-28v28m10-28v13m130 4v21m10-21v21m32-29v33"
      />
      <path
        fill="var(--trees)"
        d="M-46 364q10-28 36-16 12-37 44-16 20-34 39 5 23-14 38 21 24-29 43-14 8-30 39-14 20-22 32 4 48-23 55 30Z"
      />
    </g>
  );
}

function Stamp() {
  return (
    <g>
      <circle r="30" fill="var(--stamp-halo)" opacity=".85" />
      <circle r="25" fill="#ffc54a" stroke="#fff9da" strokeWidth="3" />
      <g fill="white" stroke="#163b70" strokeLinejoin="round" strokeWidth="2.6" transform="rotate(-9)">
        <rect x="-16" y="-11" width="32" height="23" rx="3" />
        <path d="m-15 10 13-11h4l13 11" fill="#bcdfff" />
        <path d="M-15-9 0 2 15-9" />
      </g>
    </g>
  );
}

const stars = [
  [63, 63],
  [389, 170],
  [142, 125],
  [258, 19],
  [635, 88],
  [779, 102],
  [456, 39],
  [523, 203],
  [866, 54],
  [944, 123],
];
export const FlightScene = memo(function FlightScene({
  width,
  svgRef,
}: {
  width: number;
  svgRef: RefObject<SVGSVGElement>;
}) {
  return (
    <svg
      className="airspace"
      viewBox={"0 0 " + width + " 400"}
      preserveAspectRatio="none"
      ref={svgRef}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="flight-sky" x1="0" y1="0" x2="0" y2="1">
          <stop stopColor="var(--sky-top)" />
          <stop stopColor="var(--sky-middle)" offset=".68" />
          <stop stopColor="var(--sky-end)" offset="1" />
        </linearGradient>
        <g id="flight-cloud">
          <path d="M0 0q2-22 27-18c7-41 69-40 75-2q26-7 32 20Z" fill="var(--cloud-light)" />
          <path d="M0 0h134q-4-10-16-10H78Q44-21 38-10H6Z" fill="var(--cloud-dim)" />
        </g>
        <g id="flight-bridge">
          <Bridge />
        </g>
        <g id="flight-city">
          <City />
        </g>
        <g id="flight-letter">
          <Stamp />
        </g>
        <path id="flight-stars" d="M-5 0Q0 0 0-8Q0 0 5 0Q0 0 0 8Q0 0-5 0Z" />
      </defs>
      <rect width={width} height="400" fill="url(#flight-sky)" />
      <g className="night-stars" fill="#fff3c9">
        {stars.map(([x, y]) => (
          <use key={x} href="#flight-stars" x={x} y={y} />
        ))}
      </g>
      <g transform={"translate(" + width * 0.78 + " 69)"}>
        <circle r="62" fill="var(--sun)" opacity=".15" />
        <circle r="47" fill="var(--sun)" opacity=".35" />
        <circle r="35" fill="var(--sun)" />
        <circle cx="13" cy="-11" r="31" className="night-stars" fill="var(--sky-top)" />
      </g>
      <g id="air-clouds">
        {[-1, 0, 1, 2].map((i) => (
          <g key={i} transform={"translate(" + i * 680 + " 0)"}>
            <use href="#flight-cloud" transform="translate(69 112) scale(.78)" />
            <use href="#flight-cloud" transform="translate(340 75) scale(.46)" />
            <use href="#flight-cloud" transform="translate(533 191) scale(.98)" />
            <path
              d="M282 134q9-9 17 1 1-11 14-12m2 27q6-6 11 1 4-10 13-9"
              stroke="var(--blocks)"
              strokeWidth="3"
              fill="none"
              strokeLinecap="round"
            />
          </g>
        ))}
      </g>
      <g id="air-hills" fill="var(--hill)">
        {[0, 1, 2].map((i) => (
          <path
            key={i}
            transform={"translate(" + i * 918 + " 0)"}
            d="M0 328Q50 247 166 279C295 314 308 206 415 254S536 328 640 268S841 314 918 328V390H0Z"
          />
        ))}
      </g>
      <g id="air-coast">
        {[0, 1, 2].map((i) => (
          <g key={i} transform={"translate(" + i * 900 + " 0)"}>
            <use href="#flight-bridge" />
            <path
              fill="var(--trees)"
              d="M310 364q32-51 71-37 8-42 71-24 47 9 89 61ZM-119 364q65-64 139-31l26 31Z"
            />
            <use href="#flight-city" x="514" />
          </g>
        ))}
      </g>
      <path fill="var(--bay)" d={"M0 364h" + width + "v36H0Z"} />
      <g id="air-waves" stroke="var(--foam)" strokeLinecap="round" strokeWidth="3.4">
        {Array.from({ length: 10 }, (_, i) => (
          <path
            key={i}
            transform={"translate(" + i * 164 + " 0)"}
            d="M0 377h42m10 0h20m30 13h35m-123 2h12m60-21h33"
          />
        ))}
      </g>
      <g
        id="air-guides"
        fill="none"
        strokeWidth="1.6"
        stroke="var(--lane)"
        strokeDasharray="3 9"
        strokeLinecap="round"
      >
        {laneY.map((y) => (
          <path key={y} d={"M0 " + y + "h" + width} />
        ))}
      </g>
      <g id="air-mail">
        {Array.from({ length: deliveries }, (_, i) => (
          <use key={i} href="#flight-letter" />
        ))}
      </g>
      <path
        id="air-trace"
        fill="none"
        stroke="var(--trace)"
        strokeWidth="3.2"
        strokeLinecap="round"
        strokeDasharray="7 9"
      />
      <g id="air-plane" stroke="#163565" strokeWidth="2.6" strokeLinejoin="round">
        <path fill="#3272e6" d="M-32-23 44-8-18 27l-1-23Z" />
        <path fill="#f9fdff" d="m-32-23 76 15-63 12Z" />
        <path fill="#1c4ea6" d="m-19 4 1 23 13-14L44-8Z" />
        <path fill="#84b5ff" d="M-8 6-18 27-7 16 44-8Z" />
        <path fill="#e4f2ff" d="M-8 6 44-8 10 29Z" />
        <path stroke="#427ee5" d="m1 11 9 10" strokeWidth="3.5" />
      </g>
      <g id="air-spark">
        {Array.from({ length: 8 }, (_, i) => (
          <path
            key={i}
            transform={"rotate(" + i * 45 + ")"}
            d="M0-38v-13"
            fill="none"
            stroke={i % 2 ? "#ffc137" : "white"}
            strokeWidth="5"
            strokeLinecap="round"
          />
        ))}
      </g>
    </svg>
  );
});

// Update transforms on the existing SVG. React handles controls and score changes.
export function makePainter(svg: SVGSVGElement, width: number) {
  const node = (id: string) => svg.querySelector<SVGElement>("#air-" + id)!;
  const plane = node("plane"),
    trace = node("trace"),
    burst = node("spark");
  const parallax = [
    ["clouds", 0.012, 680],
    ["hills", 0.019, 918],
    ["coast", 0.041, 900],
    ["waves", 0.083, 164],
  ].map(([id, speed, period]) => ({ node: node(String(id)), speed: Number(speed), period: Number(period) }));
  const letters = Array.from(node("mail").children);
  const x = Math.max(76, width * 0.19);
  return (flight: Flight, still: boolean) => {
    const { time, results, plan } = flight;
    const index = results.length;
    const y = still ? laneY[flight.lane] : flight.y;
    const roll = still ? 0 : Math.max(-25, Math.min(25, flight.velocity * 0.029));
    for (const layer of parallax)
      layer.node.setAttribute(
        "transform",
        "translate(" + (still ? 0 : -((time * layer.speed) % layer.period)) + " 0)",
      );
    plane.setAttribute("transform", "translate(" + x + " " + y + ") rotate(" + roll + ")");
    trace.setAttribute(
      "d",
      still || flight.trail.length < 2
        ? "M-6 " + y + "H" + (x - 30)
        : flight.trail
            .map((point, i) => (i ? "L" : "M") + (x - 30 - i * width * 0.012) + " " + point)
            .join(" "),
    );
    for (let i = 0; i < letters.length; i++) {
      const dx = still ? x + (width - x) * 0.59 : x + ((plan[i].time - time) * (width - x)) / 2850;
      const visible = still ? i === index : i >= index && dx <= width + 50;
      if (visible) letters[i].setAttribute("transform", "translate(" + dx + " " + laneY[plan[i].lane] + ")");
      letters[i].setAttribute("visibility", visible ? "visible" : "hidden");
    }
    const pulse = index ? (time - plan[index - 1].time) / 400 : 1;
    if (!still && pulse < 1 && results[index - 1]) {
      burst.setAttribute(
        "transform",
        "translate(" + x + " " + laneY[plan[index - 1].lane] + ") scale(" + (0.55 + pulse) + ")",
      );
      burst.setAttribute("opacity", String(1 - pulse));
    } else burst.setAttribute("opacity", "0");
  };
}
