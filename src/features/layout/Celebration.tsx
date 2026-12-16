import { useEffect, useRef, useState } from "react";
import { FiArrowUpRight, FiX } from "react-icons/fi";
import "./celebration.css";

const sequence = [
  "ArrowUp",
  "ArrowUp",
  "ArrowDown",
  "ArrowDown",
  "ArrowLeft",
  "ArrowRight",
  "ArrowLeft",
  "ArrowRight",
  "b",
  "a",
];
const colors = ["#3779ed", "#eb5644", "#ffbe27", "#23ad6b", "#d3ff33"];

function confetti(container: HTMLDivElement) {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const high = Math.min(innerHeight, 850);
  const wide = Math.min(innerWidth, 1350);
  // Give each paper strip its own initial velocity and let gravity pull it down.
  for (let i = 0; i < 54; i++) {
    const paper = document.createElement("i");
    const fromLeft = i % 2 === 0;
    paper.style.left = fromLeft ? "0" : "100%";
    paper.style.background = colors[i % colors.length];
    const vx = (fromLeft ? 1 : -1) * wide * (0.19 + Math.random() * 0.46);
    const vy = high * (0.86 + Math.random() * 0.98);
    const spin = 360 * (Math.random() * 3 - 1.5);
    const frames = Array.from({ length: 33 }, (_, n) => {
      const t = n / 16;
      const x = vx * (1 - Math.exp(-t)) * 1.65;
      const y = high * 0.96 * t * t - vy * t;
      return { transform: `translate3d(${x}px, ${y}px, 0) rotate(${spin * t}deg) rotateX(${720 * t}deg)` };
    });
    container.appendChild(paper);
    const animation = paper.animate(frames, { duration: 2100, delay: Math.random() * 160, fill: "both" });
    animation.onfinish = () => paper.remove();
  }
}

export function useCelebration() {
  const [goal, setGoal] = useState(0);
  useEffect(() => {
    let current = 0;
    function follow(event: KeyboardEvent) {
      if (
        event.ctrlKey ||
        event.metaKey ||
        event.altKey ||
        event.repeat ||
        document.querySelector("dialog[open]") ||
        (event.target instanceof HTMLElement && event.target.closest("input, textarea, [contenteditable]"))
      ) {
        current = 0;
        return;
      }
      if (event.key === "Escape") setGoal(0);
      const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;
      current = sequence[current] === key ? current + 1 : Number(key === sequence[0]);
      if (current === sequence.length) {
        current = 0;
        setGoal((n) => n + 1);
      }
    }
    window.addEventListener("keydown", follow);
    return () => window.removeEventListener("keydown", follow);
  }, []);
  return {
    celebrate: () => setGoal((n) => n + 1),
    celebration: goal ? <Celebration key={goal} close={() => setGoal(0)} /> : null,
  };
}

function Celebration({ close }: { close: () => void }) {
  const layer = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const node = layer.current!;
    confetti(node);
    return () => node.replaceChildren();
  }, []);
  return (
    <>
      <div ref={layer} className="confetti" aria-hidden="true" />
      <div className="goal" role="status">
        <strong>Goooal!</strong>
        <a href="/projects?project=football-quiz">
          Football Quiz <FiArrowUpRight aria-hidden="true" />
        </a>
        <button type="button" aria-label="Dismiss celebration" onClick={close}>
          <FiX />
        </button>
      </div>
    </>
  );
}
