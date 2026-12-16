import { useEffect, useRef, useState } from "react";
import { FiRotateCcw, FiRotateCw, FiPlay, FiPause } from "react-icons/fi";
import sculpture from "./sculpture.webp";
import type { mount, Shape } from "./sculpture";

export default function Stage() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const renderer = useRef<ReturnType<typeof mount>>();
  const [shape, setShape] = useState<Shape>("Trefoil");
  const [paused, setPaused] = useState(false);
  const [ready, setReady] = useState(false);
  const [hue, setHue] = useState(0);
  const [reduced, setReduced] = useState(() => matchMedia("(prefers-reduced-motion: reduce)").matches);
  useEffect(() => {
    let cancelled = false;
    const node = canvas.current!;
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    const change = () => setReduced(media.matches);
    const fallback = () => {
      renderer.current?.dispose();
      renderer.current = undefined;
      delete node.dataset.ready;
      if (!cancelled) setReady(false);
    };
    node.addEventListener("webglcontextlost", fallback);
    media.addEventListener("change", change);
    const gl = node.getContext("webgl2", { alpha: true, antialias: true, powerPreference: "low-power" });
    if (gl)
      import("./sculpture")
        .then(({ mount }) => {
          if (cancelled) return;
          renderer.current = mount(node, gl);
          setReady(!!renderer.current);
        })
        .catch(fallback);
    return () => {
      cancelled = true;
      media.removeEventListener("change", change);
      node.removeEventListener("webglcontextlost", fallback);
      renderer.current?.dispose();
    };
  }, []);
  return (
    <>
      <div className="stage" style={{ filter: "hue-rotate(" + hue + "deg)" }} aria-hidden="true">
        <canvas ref={canvas} />
        {!ready && <img src={sculpture} alt="" />}
        <span className="drag">↔ &nbsp; Drag to rotate</span>
      </div>
      <div className="title-block">
        <div className="role">
          <span aria-hidden="true" />
          3D Lab
        </div>
        <h1>
          <span>
            <b>Jasur</b>
          </span>{" "}
          <span>
            <b>Shukurov</b>
          </span>
        </h1>
        <div className="controls">
          <label>
            Color
            <input
              aria-label="Sculpture hue"
              type="range"
              min="0"
              max="360"
              value={hue}
              onChange={(e) => setHue(+e.target.value)}
            />
          </label>
          {ready && (
            <>
              <button className="icon" aria-label="Rotate left" onClick={() => renderer.current?.rotate(-1)}>
                <FiRotateCcw />
              </button>
              <button className="icon" aria-label="Rotate right" onClick={() => renderer.current?.rotate(1)}>
                <FiRotateCw />
              </button>
              {!reduced && (
                <button
                  className="icon"
                  aria-label={paused ? "Play animation" : "Pause animation"}
                  onClick={() => {
                    renderer.current?.stop(!paused);
                    setPaused(!paused);
                  }}
                >
                  {paused ? <FiPlay /> : <FiPause />}
                </button>
              )}
            </>
          )}
        </div>
        {ready && (
          <div className="sculpture-shapes" role="group" aria-label="Sculpture shape">
            {(["Trefoil", "Weave", "Coil"] as const).map((value) => (
              <button
                key={value}
                type="button"
                aria-pressed={shape === value}
                onClick={() => {
                  if (value === shape) return;
                  renderer.current?.shape(value);
                  setShape(value);
                }}
              >
                {value}
              </button>
            ))}
          </div>
        )}
      </div>
    </>
  );
}
