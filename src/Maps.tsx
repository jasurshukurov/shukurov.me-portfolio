import { memo, useMemo, useRef, useState } from "react";
import { FiArrowRight, FiGlobe, FiMapPin, FiRefreshCw, FiZoomIn, FiZoomOut } from "react-icons/fi";
import { feature } from "topojson-client";
import type { GeometryCollection, Topology } from "topojson-specification";
import map from "world-atlas/countries-110m.json";
import "./maps.css";

// A landmark guessing game. These are public city centres, unrelated to the visitor.
const cities = [
  {
    name: "Paris",
    x: 2.35,
    y: 48.86,
    hint: "My river is the Seine. Look for an iron tower on its left bank.",
  },
  {
    name: "Cairo",
    x: 31.24,
    y: 30.04,
    hint: "The Nile flows through me. The pyramids at Giza are close by.",
  },
  {
    name: "Tokyo",
    x: 139.69,
    y: 35.68,
    hint: "I was once called Edo. My trains go through Shinjuku and Shibuya.",
  },
  {
    name: "Sydney",
    x: 151.21,
    y: -33.87,
    hint: "My opera house looks like sails beside a huge arched harbour bridge.",
  },
  {
    name: "Rio de Janeiro",
    x: -43.17,
    y: -22.91,
    hint: "A cable car climbs Sugarloaf Mountain above my bay.",
  },
  { name: "Mexico City", x: -99.13, y: 19.43, hint: "The ruins of Tenochtitlan lie below my streets." },
  {
    name: "Cape Town",
    x: 18.42,
    y: -33.93,
    hint: "Table Mountain has a flat top that overlooks my waterfront.",
  },
  {
    name: "Reykjavík",
    x: -21.94,
    y: 64.15,
    hint: "I am an island capital heated by geothermal water in the North Atlantic.",
  },
  {
    name: "Singapore",
    x: 103.82,
    y: 1.35,
    hint: "I’m a city-state with a famous statue that’s half lion and half fish.",
  },
  {
    name: "Vancouver",
    x: -123.12,
    y: 49.28,
    hint: "My seawall circles Stanley Park on Canada’s Pacific coast.",
  },
  {
    name: "Buenos Aires",
    x: -58.38,
    y: -34.6,
    hint: "Tango dancers and the colorful buildings of La Boca draw visitors here.",
  },
  { name: "Delhi", x: 77.2, y: 28.61, hint: "The Red Fort stands beside my old city near the Yamuna River." },
];

function shuffled<T>(values: T[]) {
  const copy = values.slice();
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function start() {
  return shuffled(cities)
    .slice(0, 5)
    .map((city) => ({
      city,
      options: shuffled([city, ...shuffled(cities.filter((c) => c !== city)).slice(0, 3)]),
    }));
}

function pathFor(polygon: number[][][]) {
  return polygon
    .map((ring) => "M" + ring.map(([x, y]) => x.toFixed(2) + "," + (-y).toFixed(2)).join("L") + "Z")
    .join("");
}
const atlas = map as unknown as Topology<{ countries: GeometryCollection }>;
const paths = feature(atlas, atlas.objects.countries).features.map((f) => {
  const shape = f.geometry;
  return shape.type === "Polygon"
    ? pathFor(shape.coordinates)
    : shape.type === "MultiPolygon"
      ? shape.coordinates.map(pathFor).join("")
      : "";
});

const Land = memo(function Land() {
  return (
    <g className="land">
      {paths.map((d, i) => (
        <path key={i} d={d} fillRule="evenodd" />
      ))}
    </g>
  );
});

export default function Maps() {
  const question = useRef<HTMLHeadingElement>(null);
  const [game, setGame] = useState(start);
  const [round, setRound] = useState(0);
  const [answers, setAnswers] = useState<string[]>([]);
  const [zoomed, setZoomed] = useState(false);
  const [hint, setHint] = useState(false);
  const [end, setEnd] = useState(false);
  const { city, options } = game[round];
  const picked = answers[round];
  const score = answers.filter((a, i) => a === game[i].city.name).length;
  const view = useMemo(
    () => ({
      x: zoomed ? Math.min(120, Math.max(-120, city.x)) : 0,
      y: zoomed ? Math.min(60, Math.max(-60, city.y)) : 10,
      scale: zoomed ? 3 : 1,
    }),
    [zoomed, city],
  );
  function next() {
    requestAnimationFrame(() => question.current?.focus({ preventScroll: true }));
    setHint(false);
    setZoomed(false);
    if (end) {
      setGame(start());
      setAnswers([]);
      setRound(0);
      setEnd(false);
    } else if (round === game.length - 1) setEnd(true);
    else setRound(round + 1);
  }
  return (
    <section className="maps">
      <div className="map-title">
        <FiGlobe />
        <h1>Maps</h1>
        <span>City quiz</span>
      </div>
      <div className="map-layout">
        <div className="atlas">
          <svg viewBox="-180 -90 360 180" aria-hidden="true">
            <g style={{ transform: `scale(${view.scale}) translate(${-view.x}px,${view.y}px)` }}>
              <Land />
            </g>
          </svg>
          <div
            className="map-pin"
            style={{
              left: 50 + ((city.x - view.x) * view.scale) / 3.6 + "%",
              top: 50 - ((city.y - view.y) * view.scale) / 1.8 + "%",
            }}
          >
            <FiMapPin aria-hidden="true" />
          </div>
          <button
            type="button"
            className="icon"
            aria-label={zoomed ? "Show world map" : "Zoom to the pin"}
            onClick={() => setZoomed(!zoomed)}
          >
            {zoomed ? <FiZoomOut /> : <FiZoomIn />}
          </button>
          <span>Natural Earth</span>
        </div>
        <div className="quiz">
          <div className="quiz-score">
            Round {round + 1} of {game.length}
            <strong>{score} correct</strong>
          </div>
          <h2 ref={question} tabIndex={-1}>
            {end ? (
              `You got ${score} out of ${game.length}!`
            ) : (
              <>
                <span className="sr-only">
                  Round {round + 1} of {game.length}. The pin is near {Math.round(Math.abs(city.y))} degrees{" "}
                  {city.y < 0 ? "south" : "north"}, {Math.round(Math.abs(city.x))} degrees{" "}
                  {city.x < 0 ? "west" : "east"}.{" "}
                </span>
                Which city is this?
              </>
            )}
          </h2>
          {end ? (
            <ol>
              {game.map((g, i) => (
                <li key={g.city.name}>
                  {g.city.name} {answers[i] === g.city.name ? "✓" : "· You chose " + answers[i]}
                </li>
              ))}
            </ol>
          ) : (
            <>
              <button className="clue" aria-expanded={hint} onClick={() => setHint(!hint)}>
                {hint ? "Hide clue" : "Give me a clue"}
              </button>
              {(hint || picked) && (
                <p className="map-clue" aria-live="polite">
                  {city.hint}
                </p>
              )}
              <div className="choices">
                {options.map(({ name }) => (
                  <button
                    key={name}
                    className={picked && name === city.name ? "correct" : picked === name ? "incorrect" : ""}
                    disabled={!!picked}
                    onClick={() => setAnswers([...answers, name])}
                  >
                    {name}
                    {picked && name === city.name ? " ✓" : picked === name ? " ×" : ""}
                  </button>
                ))}
              </div>
              <p role="status">
                {picked && (picked === city.name ? "That’s right!" : "The pin is in " + city.name + ".")}
              </p>
            </>
          )}
          {(picked || end) && (
            <button className="action primary next-round" onClick={next}>
              {end ? (
                <>
                  Play again <FiRefreshCw />
                </>
              ) : (
                <>
                  {round === game.length - 1 ? "See results" : "Next city"} <FiArrowRight />
                </>
              )}
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
