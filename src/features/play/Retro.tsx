import { useEffect, useRef, useState } from "react";
import { PROJECTS } from "../../data/projects";
import { searchProjects } from "../../search";
import "./retro.css";

// Seven rows of five pixels per character, with an offset print shadow.
const bitmap: Record<string, number[]> = {
  S: [15, 16, 16, 14, 1, 1, 30],
  H: [17, 17, 17, 31, 17, 17, 17],
  U: [17, 17, 17, 17, 17, 17, 14],
  K: [17, 18, 20, 24, 20, 18, 17],
  R: [30, 17, 17, 30, 20, 18, 17],
  O: [14, 17, 17, 17, 17, 17, 14],
  V: [17, 17, 17, 17, 17, 10, 4],
};
function Pixels() {
  return (
    <svg viewBox="0 0 242 44" shapeRendering="crispEdges" aria-hidden="true">
      {Array.from("SHUKUROV").map((letter, i) => {
        const path = bitmap[letter]
          .map((row, y) =>
            [16, 8, 4, 2, 1]
              .map((bit, x) => (row & bit ? "M" + x * 5 + " " + y * 5 + "h5v5h-5Z" : ""))
              .join(""),
          )
          .join("");
        return (
          <g
            key={i}
            transform={"translate(" + (i * 30 + 2) + " 2)"}
            className="retro-letter"
            style={{ animationDelay: i * 45 + "ms" }}
          >
            <path d={path} fill="#1d154f" transform="translate(3 4)" />
            <path
              d={path}
              fill={
                ["#2059d1", "#ee361d", "#ffb500", "#215ad1", "#159457", "#ed4523", "#2059d1", "#12945b"][i]
              }
            />
          </g>
        );
      })}
    </svg>
  );
}

function Orbit() {
  return (
    <svg viewBox="0 0 40 35" shapeRendering="crispEdges" aria-hidden="true">
      <circle cx="20" cy="17" r="15" fill="#3489ec" stroke="#171a67" strokeWidth="2" />
      <path
        d="M11 6h8v5h-4v4h6v7h-5v6h-3v-7H8v-7H6v-3h5zm13 0h5v4h4v5h-6v-4h-3zm6 13h4v4h-4v4h-4v-6h4z"
        fill="#7cff4c"
      />
      <path d="M4 18Q-10 34 20 22Q46 9 35 8" fill="none" stroke="#ffca22" strokeWidth="3" />
    </svg>
  );
}

export default function Retro({ onClose }: { onClose: () => void }) {
  const [term, setTerm] = useState("");
  const [query, setQuery] = useState("");
  const [night, setNight] = useState(false);
  const search = useRef<HTMLInputElement>(null);
  const list = searchProjects(query, "all");
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);
  useEffect(() => {
    const exit = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        if (term || query) {
          setTerm("");
          setQuery("");
          search.current?.focus();
        } else onClose();
      }
    };
    document.addEventListener("keydown", exit);
    return () => document.removeEventListener("keydown", exit);
  }, [onClose, term, query]);
  function surprise() {
    const project = PROJECTS[Math.floor(Math.random() * PROJECTS.length)];
    window.location.assign("/projects?project=" + project.id);
  }
  return (
    <main id="content" className={"retro" + (night ? " retro-night" : "")}>
      <section className="retro-window">
        <div className="retro-caption">
          <Orbit />
          <b>Jasur’s Home Page · 1998 Edition</b>
          <button aria-label="Return to today" title="Return to today (Esc)" onClick={onClose}>
            ×
          </button>
        </div>
        <nav className="retro-tool" aria-label="1998 edition">
          <button onClick={onClose}>← Back to today</button>
          <a href="/email">
            <span aria-hidden="true">✉</span> Mail
          </a>
          <a href="/resume">Résumé</a>
          <button type="button" aria-pressed={night} onClick={() => setNight(!night)}>
            {night ? "Day" : "Night"}
          </button>
        </nav>
        <div className="retro-content">
          <div className="retro-welcome">✦ Welcome to my little corner of the Web ✦</div>
          <h1>
            <span className="sr-only">Shukurov 1998</span>
            <Pixels />
          </h1>
          <form
            role="search"
            onSubmit={(event) => {
              event.preventDefault();
              setQuery(term.trim());
            }}
          >
            <label htmlFor="retro-search">Search my projects</label>
            <input
              ref={search}
              id="retro-search"
              type="text"
              maxLength={100}
              value={term}
              onChange={(event) => setTerm(event.target.value)}
              autoComplete="off"
            />
            <div>
              <button type="submit">Search</button>{" "}
              <button type="button" onClick={surprise}>
                Surprise me!
              </button>
            </div>
          </form>
          <div className="retro-links">
            <a href="/about">About me</a> <a href="/photos">Photo album</a>{" "}
            <a href="/scholar">Reading room</a> <a href="/?egg=flight">Games</a>
          </div>
          <section className="retro-results">
            <h2>
              <span role="status">
                {query
                  ? list.length + " " + (list.length === 1 ? "match" : "matches") + " for “" + query + "”"
                  : "Project directory"}
              </span>
            </h2>
            {list.length > 0 && (
              <ul>
                {list.map((project) => (
                  <li key={project.id}>
                    <a href={"/projects?project=" + project.id}>{project.title}</a>
                    {project.id === "football-quiz" && <small>NEW!</small>}
                  </li>
                ))}
              </ul>
            )}
            {query && (
              <button
                type="button"
                onClick={() => {
                  setTerm("");
                  setQuery("");
                  search.current?.focus();
                }}
              >
                Show all projects
              </button>
            )}
          </section>
          <div className="retro-counter">
            <span>
              <b>{String(PROJECTS.length).padStart(6, "0")}</b> projects indexed
            </span>
            <span className="retro-badge">Best viewed at 800 × 600</span>
          </div>
        </div>
        <div className="retro-bottom">
          <span>Done</span>
          <span>56k dial-up club</span>
        </div>
      </section>
    </main>
  );
}
