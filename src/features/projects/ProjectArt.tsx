import { screens } from "./screens";
import { Preview } from "./Preview";

/* Decorative, self-contained scenes. No SVG IDs so the same art can appear twice. */
const ink = "#183068";

function Star({ x, y, size = 10, color = "white" }: { x: number; y: number; size?: number; color?: string }) {
  return (
    <path
      transform={`translate(${x} ${y}) scale(${size / 10})`}
      fill={color}
      d="M0-11Q1-1 10 0Q1 1 0 11Q-1 1-10 0Q-1-1 0-11"
    />
  );
}

function Cloud({ x, y, scale = 1 }: { x: number; y: number; scale?: number }) {
  return (
    <path
      transform={`translate(${x} ${y}) scale(${scale})`}
      fill="#fffdf5"
      d="M0 0Q0-10 12-9C15-30 45-30 49-8Q63-10 64 0Z"
    />
  );
}

function Paris() {
  return (
    <>
      <path fill="#b8dfff" d="M0 0H400V184H0Z" />
      <circle fill="#ffbd32" cx="242" cy="77" r="47" />
      <Cloud x={31} y={64} />
      <Cloud x={252} y={83} scale={0.8} />
      <Cloud x={104} y={84} scale={0.45} />
      <path
        d="M-5 74C83 141 128 14 221 32S287 60 320 37"
        stroke="#fff"
        strokeWidth="2"
        strokeDasharray="5 6"
        fill="none"
      />
      <path d="m309 31 43-11-20 34-7-15z" fill="#f14238" />
      <path d="m325 39 27-19-33 16 2 13z" fill="#b4233f" />
      <path
        fill="#8cb6f9"
        d="M0 96h39v19h32v-13h28v12h21v-16h29v24h101v-18h18v-7h21v15h11v-8q16-32 32 0v11h15V89h53v61H0Z"
      />
      <path fill="#518de5" d="M0 127h95v-13h31v13h31v15h79v-11h48v-12h27v-8h40v18h49v22H0Z" />
      <g fill={ink} transform="translate(185 0)">
        <path d="M-2 28h4c3 58 14 88 45 118H27C22 116-22 116-27 146h-20C-16 116-5 86-2 28" />
        <path d="M-1 17h2v16h-2zM-7 36H7v4H-7zM-17 83h34v5h-34zM-31 111h62v6h-62z" />
        <path d="M0 59l-3 21h6zM0 91l-10 17h20z" fill="#b8dfff" />
      </g>
      <path d="M0 147H400V184H0Z" fill="#6bbaf5" />
      <path
        d="M0 144H400V177H332C330 146 247 146 245 177H233C231 145 148 145 146 177H133C131 146 48 146 46 177H0Z"
        fill={ink}
      />
      <path d="M0 143H400" stroke="#fff8de" strokeWidth="4" />
      <path
        d="M144 182h48m29-13h-35m90 5h34M58 169h27"
        stroke="#d7f5ff"
        strokeWidth="3"
        strokeLinecap="round"
      />
      {[23, 54, 87, 322, 353, 388].map((x, i) => (
        <g key={x}>
          <ellipse
            cx={x}
            cy={i % 2 ? 109 : 118}
            rx={i % 2 ? 25 : 19}
            ry={i % 2 ? 32 : 22}
            fill={i % 2 ? "#09866d" : "#22b68b"}
          />
          <path d={`M${x} 108v34m0-14 9-10`} stroke={ink} strokeWidth="3" />
        </g>
      ))}
      <Star x={136} y={28} size={7} />
      <Star x={299} y={97} size={6} />
    </>
  );
}

function Stocks() {
  return (
    <>
      <path fill="#bcf0dc" d="M0 0H400V184H0Z" />
      <path
        d="M0 140H400M0 100H400M0 60H400M40 0V184M80 0V184M120 0V184M160 0V184M200 0V184M240 0V184M280 0V184M320 0V184M360 0V184"
        stroke="#98e1c9"
        fill="none"
      />
      <path d="M0 163 92 104 152 130 220 69 260 84 347 26 400 56V184H0Z" fill="#8bdcc5" />
      {[68, 42, 76, 104, 80, 119, 146].map((height, i) => (
        <rect
          key={i}
          x={45 + i * 47}
          y={189 - height}
          width="30"
          height={height}
          rx="6"
          fill={i % 3 === 1 ? "#ff8371" : "#20b282"}
        />
      ))}
      <path
        d="M0 163 76 88 124 125 214 36 256 64 311 21m-25 1 25-1-6 24"
        stroke="#06735f"
        fill="none"
        strokeLinejoin="round"
        strokeLinecap="round"
        strokeWidth="8"
      />
      <g transform="rotate(-7 180 100)">
        <path
          d="M133 51h94a20 20 0 0 1 20 20v58a20 20 0 0 1-20 20h-19l-24 20v-20h-51a20 20 0 0 1-20-20V71a20 20 0 0 1 20-20"
          fill="#057c71"
          opacity=".33"
          transform="translate(0 6)"
        />
        <path
          d="M133 51h94a20 20 0 0 1 20 20v58a20 20 0 0 1-20 20h-19l-24 20v-20h-51a20 20 0 0 1-20-20V71a20 20 0 0 1 20-20"
          fill="#fffdf7"
        />
        <path d="M180 51V31" stroke={ink} strokeWidth="5" />
        <circle cx="180" cy="29" r="10" fill="#ff7046" />
        <rect x="128" y="70" width="104" height="57" rx="25" fill={ink} />
        <path
          d="M149 94q6-12 12 0m38 0q6-12 12 0m-40 10q9 11 18 0"
          stroke="#87f5cd"
          strokeWidth="5"
          strokeLinecap="round"
          fill="none"
        />
      </g>
      <g transform="rotate(9 256 102)">
        <circle cx="256" cy="102" r="30" fill="#f7960d" />
        <circle cx="256" cy="98" r="30" fill="#ffc537" stroke="#fff0b8" strokeWidth="4" />
        <path
          d="M265 88c-2-5-18-5-18 3s18 4 18 13-16 8-19 3m10-27v36"
          stroke="#b95a0e"
          strokeLinecap="round"
          strokeWidth="4"
          fill="none"
        />
      </g>
      <Star x={65} y={43} size={13} />
      <Star x={87} y={29} size={5} color="#08775b" />
      <Star x={370} y={83} />
    </>
  );
}

function Avatar() {
  return (
    <>
      <path fill="#e3d9ff" d="M0 0H400V184H0Z" />
      <circle fill="#c1a9ff" cx="200" cy="101" r="90" />
      {[0, 1].map((side) => (
        <g key={side} transform={side ? "translate(400 0) scale(-1 1)" : undefined}>
          {[12, 26, 45, 20, 55, 84, 38, 102, 70, 36, 18, 42].map((h, i) => (
            <rect
              key={i}
              x={i * 11}
              width="6"
              rx="3"
              y={92 - h / 2}
              height={h}
              fill={i % 3 ? "#9270eb" : "#ffffff"}
            />
          ))}
        </g>
      ))}
      <path d="M128 184q5-43 72-43t72 43Z" fill="#3156d9" />
      <path d="M179 128v20q18 33 42 0v-20Z" fill="#d57253" />
      <rect x="139" y="33" width="121" height="105" rx="51" fill={ink} />
      <rect x="151" y="49" width="98" height="94" rx="42" fill="#ffb68c" />
      <path d="M145 84c0-87 117-71 110-1-11-2-29-11-40-29q-13 25-70 30" fill={ink} />
      <circle cx="161" cy="54" r="21" fill={ink} />
      <circle cx="194" cy="43" r="24" fill={ink} />
      <circle cx="227" cy="46" r="18" fill={ink} />
      <g fill={ink}>
        <rect x="175" y="88" width="7" height="12" rx="4" />
        <rect x="218" y="88" width="7" height="12" rx="4" />
        <path d="M189 112h22q-1 14-11 14t-11-14" />
      </g>
      <path d="M195 124q5-7 11 0-6 6-11 0" fill="#ff7174" />
      <g stroke="#fff" strokeWidth="5" strokeLinecap="round" fill="none">
        <path d="M149 46h-19v19m120-19h19v19M149 138h-19v-19m120 19h19v-19" />
      </g>
      <Star x={90} y={29} color="#eaa411" size={13} />
      <Star x={106} y={43} size={6} />
      <Star x={316} y={155} size={12} />
      <circle cx="280" cy="122" r="23" fill="#7441d6" />
      <path d="M275 112v20l15-10Z" fill="white" />
    </>
  );
}

function Car() {
  return (
    <>
      <path fill="#ffdfcc" d="M0 0H400V184H0Z" />
      <circle cx="200" cy="113" r="96" fill="#ffb58b" />
      <path fill="#ffc4a0" d="M0 122h400v62H0z" />
      <ellipse cx="200" cy="142" rx="125" ry="9" fill="#ec9164" />
      <path
        d="M123 32H90v29m187-29h33v29M123 159H90v-27m187 27h33v-27"
        stroke="#cf4937"
        fill="none"
        strokeWidth="5"
        strokeLinecap="round"
      />
      <path
        d="M102 119v-23q0-6 8-7l24-4 28-28q6-5 17-5h31q11 0 18 6l32 28q38 7 38 23v13H102"
        fill="#275fdc"
      />
      <path d="M147 85l22-24h16v24Zm46 0V61h17q5 0 11 5l22 19Z" fill="#d3f7ff" />
      <path d="M150 85l20-22m33-1 24 23m-59 0 15-17" stroke="white" strokeWidth="5" />
      <rect x="98" y="115" width="204" height="11" rx="4" fill="#183f96" />
      <path d="M102 95h14v12h-14z" fill="#ff4c4c" />
      <path d="M276 97h15l7 10h-16Z" fill="#ffe465" />
      <path d="M199 94h12" stroke={ink} strokeWidth="4" strokeLinecap="round" />
      {[139, 257].map((x) => (
        <g key={x}>
          <circle cx={x} cy="123" r="21" fill={ink} />
          <circle cx={x} cy="123" r="10" fill="#fff" />
          <circle cx={x} cy="123" r="5" fill="#91b1ff" />
        </g>
      ))}
      <path d="M68 78h264" stroke="#fff" strokeWidth="3" strokeLinecap="round" />
      <circle cx="310" cy="32" r="19" fill="#078661" />
      <path d="m301 32 6 6 11-12" stroke="white" strokeWidth="4" fill="none" strokeLinecap="round" />
      <Star x={59} y={42} />
      <Star x={340} y={102} size={8} />
    </>
  );
}

function Travels() {
  return (
    <>
      <path fill="#bcecff" d="M0 0H400V184H0Z" />
      <circle cx="126" cy="59" r="38" fill="#ffc942" />
      <Cloud x={25} y={60} scale={1.1} />
      <Cloud x={267} y={35} scale={0.65} />
      <path fill="#60b1bb" d="M0 126 80 71 114 96 173 52 256 120 322 44 400 112V184H0Z" />
      <path fill="white" d="M147 71l26-19 31 25-29-8-7 6-4-6ZM292 78l30-34 33 29-26-8-6 11-8-7z" />
      <path d="M0 66Q89 116 220 100T400 65V184H0Z" fill="#399d78" />
      <path d="M0 118Q120 83 230 113T400 98V184H0Z" fill="#91ce71" />
      <path d="M0 116Q133 144 226 139T400 114V184H0Z" fill="#55b569" />
      <path
        d="M80 184c25-52 163-41 163-62 0-7-39-14-88-18 100 1 129 15 129 24 0 23-99 29-111 56Z"
        fill="#fff5cc"
      />
      <path
        d="M95 184c26-50 155-40 155-61 0-8-38-15-95-19 93 1 122 15 122 24 0 21-100 26-120 56Z"
        fill={ink}
      />
      <path
        d="M125 184c24-40 139-39 139-58 0-9-34-18-109-22"
        stroke="#fff5cc"
        strokeWidth="3"
        fill="none"
        strokeDasharray="14 10"
      />
      {[12, 55, 90, 328, 379].map((x, i) => (
        <path
          key={x}
          fill={i % 2 ? "#076360" : "#0b8270"}
          transform={`translate(${x} ${i % 2 ? 89 : 108}) scale(${i % 2 ? 1.4 : 1})`}
          d="M0-10l-15 31h7l-15 24h20v12h6V45h20L8 21h7Z"
        />
      ))}
      <path d="M227 97Q197 66 197 49a30 30 0 0 1 60 0q0 17-30 48" fill="#f34339" />
      <circle cx="227" cy="49" r="12" fill="white" />
      <path
        d="M103 40q6 0 10 6 5-6 10-6m15-8q5 0 8 5 3-5 8-5"
        stroke={ink}
        strokeWidth="2"
        strokeLinecap="round"
        fill="none"
      />
    </>
  );
}

function Posture() {
  return (
    <>
      <path fill="#ffedb7" d="M0 0H400V184H0Z" />
      <circle cx="200" cy="97" r="84" fill="#ffce65" />
      <path d="M0 168H400V184H0z" fill="#ffd476" />
      <rect x="110" y="84" width="31" height="75" rx="13" fill="#118069" />
      <path d="M122 154h57m-26 0v23m-20 0h40" stroke={ink} strokeWidth="8" strokeLinecap="round" />
      <path d="M164 142h45v35" stroke="#24489f" strokeWidth="23" strokeLinejoin="round" fill="none" />
      <path d="M204 174h20q5 0 6 8h-26Z" fill={ink} />
      <path d="M158 81V44h31v9l6 10h-7v9h-13v12Z" fill="#e88e67" />
      <path d="M158 71c-23-23-5-45 12-39 12-7 31-5 28 10-1 7-12 9-25 7v12q-11-7-8 5Z" fill={ink} />
      <circle cx="184" cy="54" r="2.5" fill={ink} />
      <path d="M139 132V91a21 21 0 0 1 42 0v41Z" fill="#3170e5" />
      <path
        d="M159 83v29h45"
        fill="none"
        stroke="#183f96"
        strokeWidth="17"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
      <path d="M203 106h9q9 0 10 11h-19Z" fill="#e88e67" />
      <path
        d="M224 114h40l12-35"
        fill="none"
        stroke={ink}
        strokeWidth="7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M190 124h117m-59 0v54m47-54v54" stroke="#ab552d" strokeWidth="8" strokeLinecap="round" />
      <path d="M139 47v83" stroke="white" strokeWidth="3" strokeDasharray="4 4" />
      {[47, 82, 130].map((y) => (
        <circle key={y} cx="139" cy={y} r="6" fill="#1fbd84" stroke="white" strokeWidth="2.5" />
      ))}
      <rect x="229" y="23" width="49" height="39" rx="12" fill="#07946b" />
      <path d="M241 58v15l15-14" fill="#07946b" />
      <path d="m245 41 6 6 12-12" stroke="white" strokeWidth="4" strokeLinecap="round" fill="none" />
      <Star x={69} y={68} size={14} />
      <Star x={86} y={50} size={6} color="#ffac10" />
      <Star x={314} y={89} />
      <path d="M346 150q-34-9-30-33 24 1 30 33m0 0q-2-33 26-46 2 34-26 46" fill="#198469" />
      <path d="M327 147h38l-5 29h-28Z" fill="#f1694c" />
    </>
  );
}

function Dictionary() {
  return (
    <>
      <path fill="#b3eee8" d="M0 0H400V184H0Z" />
      {[38, 362].map((x) => (
        <g key={x} fill="none" stroke="#75d7cd" strokeWidth="5">
          {[-12, 92, 196].map((y) => (
            <path
              key={y}
              transform={`translate(${x} ${y})`}
              d="M0-45 13-29 32-32 29-13 45 0 29 13 32 32 13 29 0 45-13 29-32 32-29 13-45 0-29-13-32-32-13-29Z M0-23 23 0 0 23-23 0Z"
            />
          ))}
        </g>
      ))}
      <ellipse cx="200" cy="153" rx="116" ry="10" fill="#65cec0" />
      <path d="M91 89l109 13 109-13v56l-109 13-109-13Z" fill="#bb3443" />
      <path d="M91 82l109 13 109-13v56l-109 13-109-13Z" fill="#ef504a" />
      <path d="M101 77q62-13 99 17 37-30 99-17v54q-54-12-99 18-45-30-99-18Z" fill="#ffe7b9" />
      <path d="M110 68q51-8 90 26 39-34 90-26v54q-45-11-90 27-45-38-90-27Z" fill="#fffdf5" />
      <path d="M200 97v48" stroke="#ffe7b9" strokeWidth="4" />
      {[0, 1, 2].map((i) => (
        <path
          key={i}
          transform={`translate(0 ${i * 11})`}
          d="M124 83q31 0 59 17m34 0q28-17 59-17"
          fill="none"
          stroke="#a4bdda"
          strokeWidth="4"
          strokeLinecap="round"
        />
      ))}
      <path d="M243 123v36l8-8 8 4v-37Z" fill="#285ce3" />
      <g transform="rotate(-10 159 39)">
        <path
          d="M137 11h45q12 0 12 12v28q0 12-12 12h-6v12l-16-12h-23q-12 0-12-12V23q0-12 12-12"
          fill="#1764da"
        />
        <path
          d="m147 49 12-26 12 26m-19-8h14"
          stroke="white"
          strokeWidth="5"
          strokeLinejoin="round"
          strokeLinecap="round"
          fill="none"
        />
      </g>
      <g transform="rotate(9 238 40)">
        <path
          d="M219 18h39q11 0 11 11v20q0 11-11 11h-18l-12 11V60h-9q-11 0-11-11V29q0-11 11-11"
          fill="#087e67"
        />
        <ellipse cx="235" cy="39" rx="9" ry="10" stroke="white" strokeWidth="4" fill="none" />
        <path d="M253 25q-3 4-1 7" stroke="white" strokeWidth="4" strokeLinecap="round" fill="none" />
      </g>
      <Star x={93} y={43} size={12} color="#f59d12" />
      <Star x={318} y={57} size={13} />
    </>
  );
}

function Poppi() {
  return (
    <>
      <path fill="#4154d8" d="M0 0H400V184H0Z" />
      <circle cx="211" cy="145" r="133" fill="#536bee" />
      <Cloud x={14} y={70} />
      <Cloud x={303} y={45} scale={0.78} />
      <path
        d="M0 147c40-92 76-42 106-14 50-124 84 43 122 8 44-35 39-117 101-36q35-59 71-37v116H0Z"
        fill="#859bff"
      />
      <path d="M0 126h129v58H0ZM272 108h128v76H272Z" fill="#563496" />
      <path d="M0 128h129v12H0ZM272 108h128v12H272Z" fill="#371e78" />
      <path d="M0 124h129M272 106H400" stroke="#62efa8" strokeWidth="15" strokeLinecap="round" />
      <path
        d="M99 106q24-52 62-56m64 3q28 1 59 37"
        stroke="white"
        strokeWidth="3"
        strokeDasharray="6 6"
        fill="none"
      />
      <g transform="rotate(-14 197 67)">
        <path
          d="M174 87l-11 9m54-10 10 9m-54-36-13 6m54-5 14-9"
          stroke={ink}
          strokeWidth="9"
          strokeLinecap="round"
        />
        <rect x="166" y="40" width="58" height="52" rx="14" fill="#f8882c" />
        <rect x="166" y="34" width="58" height="52" rx="14" fill="#ffd441" />
        <path
          d="M188 50v9m21-9v9m-18 9q7 10 15 0"
          stroke={ink}
          strokeWidth="5"
          strokeLinecap="round"
          fill="none"
        />
      </g>
      {[0, 1, 2].map((i) => (
        <g key={i}>
          <ellipse
            cx={299 + 34 * i}
            cy="80"
            rx="10"
            ry="13"
            fill="#ffce33"
            stroke="#fff285"
            strokeWidth="3"
          />
          <path d={`M${299 + 34 * i} 75v10`} stroke="#ee8b10" strokeWidth="4" strokeLinecap="round" />
          <path
            d={`M${20 + 38 * i} 149h10v10H${20 + 38 * i}Z M${298 + 35 * i} 138h10v10H${298 + 35 * i}Z`}
            fill="#7951bf"
          />
        </g>
      ))}
      <Star x={102} y={34} size={12} color="#ffcf3a" />
      <Star x={266} y={26} />
      <Star x={207} y={134} />
    </>
  );
}

const scenes: Record<string, () => JSX.Element> = {
  "paris-travel-guide": Paris,
  "reddit-stock-bot": Stocks,
  "gen-ai-avatars": Avatar,
  "car-recognition": Car,
  "safe-travels": Travels,
  "posture-detection": Posture,
  "izohli-lugat": Dictionary,
  "poppi-over-the-edge": Poppi,
};

export function ProjectArt({
  id,
  className,
  lazy,
  showScreens,
}: {
  id: string;
  className?: string;
  lazy?: boolean;
  showScreens?: boolean;
}) {
  const gallery = screens[id];
  const Scene = scenes[id];
  if (gallery && (showScreens || !Scene))
    return (
      <span
        className={`${className || ""} screen-art art-${id} ${gallery[0].width / gallery[0].height > 0.73 ? "art-wide" : ""}`}
        aria-hidden="true"
      >
        {gallery.slice(0, 2).map((screen) => (
          <Preview key={screen.src} screen={screen} defer={lazy} />
        ))}
      </span>
    );
  return (
    <svg className={className} viewBox="0 0 400 184" aria-hidden="true" focusable="false">
      {Scene && <Scene />}
    </svg>
  );
}
