import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { FiMail, FiPause, FiPlay, FiRotateCcw, FiX } from "react-icons/fi";
import {
  advanceFlight,
  dateKey,
  deliveries,
  lanes,
  newFlight,
  readReceipt,
  saveFlight,
  takeTurn,
} from "./flight";
import { FlightScene, makePainter } from "./FlightScene";
import "./flight.css";

type Phase = "ready" | "flying" | "paused" | "landed";
const motionQuery = "(prefers-reduced-motion: reduce)";
export default function PaperRoute({ onClose }: { onClose: () => void }) {
  const [day] = useState(dateKey);
  const [record, setRecord] = useState(() => {
    const last = readReceipt();
    return { best: last?.day === day ? last.best : 0, saved: !!last };
  });
  const [phase, setPhase] = useState<Phase>("ready");
  const [untimed, setUntimed] = useState(() => matchMedia(motionQuery).matches);
  const [width, setWidth] = useState(920);
  const [result, setResult] = useState<boolean[]>([]);
  const [lane, setLane] = useState(1);
  const dialog = useRef<HTMLDialogElement>(null);
  const svg = useRef<SVGSVGElement>(null);
  const primary = useRef<HTMLButtonElement>(null);
  const selected = useRef<HTMLButtonElement>(null);
  const [initial] = useState(() => newFlight(day));
  const game = useRef(initial);
  const paint = useRef<ReturnType<typeof makePainter>>();
  const playing = phase === "flying";
  const done = phase === "landed";
  const next = game.current.plan[result.length];
  const score = result.filter(Boolean).length;

  useLayoutEffect(() => {
    const modal = dialog.current!;
    modal.showModal();
    const size = () => {
      const board = svg.current!.getBoundingClientRect();
      if (board.height) setWidth(Math.max(360, Math.round((board.width * 400) / board.height)));
    };
    size();
    const resize = new ResizeObserver(size);
    resize.observe(svg.current!);
    return () => {
      resize.disconnect();
      modal.close();
    };
  }, []);
  useLayoutEffect(() => {
    paint.current = makePainter(svg.current!, width);
    paint.current(game.current, untimed);
  }, [width, untimed]);
  useLayoutEffect(() => {
    paint.current?.(game.current, untimed);
    if (!playing) primary.current?.focus({ preventScroll: true });
    else selected.current?.focus({ preventScroll: true });
  }, [phase]);

  useEffect(() => {
    const media = matchMedia(motionQuery);
    const pause = () => {
      if (document.hidden) setPhase((current) => (current === "flying" ? "paused" : current));
    };
    const change = () => {
      if (media.matches) {
        setUntimed(true);
        setPhase((current) => (current === "flying" ? "paused" : current));
      }
    };
    document.addEventListener("visibilitychange", pause);
    media.addEventListener("change", change);
    return () => {
      document.removeEventListener("visibilitychange", pause);
      media.removeEventListener("change", change);
    };
  }, []);

  function update() {
    const flight = game.current;
    setResult([...flight.results]);
    if (flight.results.length === deliveries) {
      setPhase("landed");
      const receipt = saveFlight(day, flight.caught);
      setRecord((previous) => ({ ...receipt, best: Math.max(previous.best, receipt.best) }));
    }
  }
  useEffect(() => {
    if (!playing || untimed) return;
    let id: number,
      last = performance.now();
    const tick = (now: number) => {
      const flight = game.current;
      const n = flight.results.length;
      advanceFlight(flight, Math.min(75, Math.max(0, now - last)));
      last = now;
      paint.current?.(flight, false);
      if (n !== flight.results.length) update();
      if (flight.results.length < deliveries) id = requestAnimationFrame(tick);
    };
    id = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(id);
  }, [playing, untimed, day]);

  function steer(index: number) {
    if (!playing) return;
    const chosen = Math.min(2, Math.max(0, index));
    game.current.lane = chosen;
    setLane(chosen);
    if (untimed) paint.current?.(game.current, true);
  }
  function launch() {
    if (phase !== "paused") {
      game.current = newFlight(day);
      setResult([]);
      setLane(1);
    }
    setPhase("flying");
  }
  function turn() {
    if (!playing || !untimed) return;
    takeTurn(game.current);
    paint.current?.(game.current, true);
    update();
  }

  return (
    <dialog
      ref={dialog}
      aria-labelledby="flight-title"
      aria-describedby="flight-guide"
      className="paper-route"
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
      onKeyDown={(event) => {
        if (event.altKey || event.ctrlKey || event.metaKey) return;
        if (playing && (event.key === "ArrowUp" || event.key === "ArrowDown" || /^[123]$/.test(event.key))) {
          event.preventDefault();
          steer(
            event.key === "ArrowUp" ? lane - 1 : event.key === "ArrowDown" ? lane + 1 : Number(event.key) - 1,
          );
          requestAnimationFrame(() => selected.current?.focus({ preventScroll: true }));
        } else if (event.code === "Space" && playing && event.target === selected.current) {
          event.preventDefault();
          if (!event.repeat) untimed ? turn() : setPhase("paused");
        } else if (event.key.toLowerCase() === "p" && !event.repeat && (playing || phase === "paused")) {
          event.preventDefault();
          setPhase(playing ? "paused" : "flying");
        }
      }}
    >
      <div className="flight-inner">
        <div className="flight-bar">
          <h2 id="flight-title">Paper Route</h2>
          <span className="flight-score">
            <FiMail aria-hidden="true" /> {score} / {deliveries}
          </span>
          {playing && (
            <button
              type="button"
              className="flight-icon"
              aria-label="Pause flight"
              title="Pause (P)"
              onClick={() => setPhase("paused")}
            >
              <FiPause />
            </button>
          )}
          <button type="button" className="flight-icon" aria-label="Close game" onClick={onClose}>
            <FiX />
          </button>
        </div>
        <div
          className="flight-board"
          data-phase={phase}
          onPointerDown={(event) => {
            if (!event.isPrimary || event.button !== 0 || !playing) return;
            const box = event.currentTarget.getBoundingClientRect();
            steer(Math.floor(((event.clientY - box.top) * 400) / box.height / 133.33));
          }}
        >
          <FlightScene width={width} svgRef={svg} />
          {playing && result.length > 0 && (
            <span className="flight-feedback" key={result.length} aria-hidden="true">
              {result.at(-1) ? "Caught!" : "Missed"}
            </span>
          )}
          {phase === "paused" && (
            <div className="flight-overlay">
              <strong>Paused</strong>
            </div>
          )}
          {done && (
            <div className="flight-overlay">
              <div className="air-postcard">
                <FiMail aria-hidden="true" />
                <strong>
                  {score === deliveries
                    ? "Perfect delivery!"
                    : score >= 6
                      ? "Mail delivered!"
                      : "Back at the bay"}
                </strong>
                <span>
                  {score === deliveries
                    ? "Every letter made it home."
                    : score === 1
                      ? "One letter caught"
                      : score + " letters caught"}
                </span>
              </div>
            </div>
          )}
        </div>
        <div className="postmarks" aria-hidden="true">
          {Array.from({ length: deliveries }, (_, i) => (
            <span
              key={i}
              className={
                result[i] === true
                  ? "caught"
                  : result[i] === false
                    ? "missed"
                    : i === result.length
                      ? "next"
                      : ""
              }
            />
          ))}
        </div>
        <p id="flight-guide" className="flight-guide" aria-live="polite">
          {phase === "ready" ? (
            "Catch ten letters over the bay. Tap a lane or use ↑ and ↓ to steer."
          ) : phase === "paused" ? (
            "Your plane is waiting. Resume when you’re ready."
          ) : done ? (
            <>
              <span className="sr-only">
                You caught {score} of {deliveries} letters.{" "}
              </span>
              {record.saved
                ? "Your receipt is waiting in Mail."
                : "Storage is off. Your score stays here until you close the game."}
            </>
          ) : next ? (
            <>
              {result.length > 0 && (
                <span className="sr-only">{result.at(-1) ? "Caught. " : "Missed. "}</span>
              )}
              Next · Letter {result.length + 1} of {deliveries} · <b>{lanes[next.lane]}</b>
              {untimed && <span className="flight-help">Choose a lane, then catch.</span>}
            </>
          ) : null}
        </p>
        <div className="flight-options">
          {playing ? (
            <>
              <div className="lane-buttons" role="group" aria-label="Choose a lane">
                {lanes.map((name, i) => (
                  <button
                    key={name}
                    type="button"
                    ref={i === lane ? selected : null}
                    aria-pressed={i === lane}
                    onClick={() => steer(i)}
                  >
                    <span aria-hidden="true">{i + 1}</span> {name}
                  </button>
                ))}
              </div>
              {untimed && (
                <button className="action primary" type="button" onClick={turn}>
                  Catch
                </button>
              )}
            </>
          ) : (
            <>
              {done && record.saved ? (
                <a href="/email?postcard=flight">
                  <FiMail /> Open receipt
                </a>
              ) : (
                <label>
                  <input
                    type="checkbox"
                    checked={untimed}
                    onChange={(event) => setUntimed(event.target.checked)}
                  />{" "}
                  Untimed
                </label>
              )}
              <button className="primary action" type="button" ref={primary} onClick={launch}>
                {done ? <FiRotateCcw aria-hidden="true" /> : <FiPlay aria-hidden="true" />}
                {done ? "Fly again" : phase === "paused" ? "Resume" : "Start flight"}
              </button>
            </>
          )}
        </div>
        <div className="flight-note">
          <span>Daily route · {day}</span>
          {playing ? (
            <>
              <span className="keys-only">{untimed ? "Space to catch" : "P to pause"}</span>
              <span className="touch-only">{untimed ? "Tap Catch" : "Tap to steer"}</span>
            </>
          ) : (
            <span>{"Best today · " + record.best + "/" + deliveries}</span>
          )}
        </div>
      </div>
    </dialog>
  );
}
