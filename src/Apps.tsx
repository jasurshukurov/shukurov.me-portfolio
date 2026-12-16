import { useEffect, useRef, useState } from "react";
import { FiArrowUpRight, FiChevronDown } from "react-icons/fi";
import { PROJECTS, ProjectItem } from "./data/projects";
import { ProjectArt } from "./features/projects/ProjectArt";
import { BsGithub, BsLinkedin } from "react-icons/bs";
import { FiHelpCircle } from "react-icons/fi";
import { AppName, appNames, appUrl, appPaths, directory } from "./directory";
import "./apps.css";

const quick: AppName[] = ["wiki", "mail", "projects", "drive", "maps", "lab"];

export function Glyph({ name }: { name: AppName }) {
  const blue = "#4285f4",
    green = "#29ab63",
    red = "#fa5144",
    gold = "#ffbe17";
  if (name === "github") return <BsGithub className="glyph" aria-hidden="true" />;
  if (name === "linkedin") return <BsLinkedin className="glyph" color="#146ec2" aria-hidden="true" />;
  return (
    <svg className="glyph" aria-hidden="true" viewBox="0 0 48 48">
      {name === "wiki" && (
        <>
          <circle cx="24" cy="24" r="22" fill="#e8e8e6" />
          <path
            stroke="#aab0b1"
            fill="none"
            d="M3 22h42M8 10q16 8 32 0M8 38q16-8 32 0M24 2c-19 0-19 44 0 44s19-44 0-44zM24 2v44"
          />
          <text
            x="24"
            y="35"
            fill="#191b14"
            textAnchor="middle"
            fontSize="31"
            fontFamily="Georgia,serif"
            fontWeight="bold"
          >
            F
          </text>
        </>
      )}
      {name === "mail" && (
        <g transform="translate(2 7) scale(1.22)">
          <path fill={blue} d="M0 5h7v23H3q-3 0-3-3Z" />
          <path fill={green} d="M29 5h7v20q0 3-3 3h-4Z" />
          <path fill={red} d="M0 5Q0-2 7 2l11 8 11-8q7-4 7 3v5L18 19 0 7Z" />
          <path fill={gold} d="M29 2q7-4 7 3v3l-7 5Z" />
          <path fill="#c5221f" d="M0 5Q0-2 7 2v11L0 8Z" />
        </g>
      )}
      {name === "maps" && (
        <g>
          <path
            fill={green}
            d="M24 47c-3 0-4-6-9-13C10 27 7 24 7 17a17 17 0 0 1 34 0q0 7-8 17c-5 7-6 13-9 13"
          />
          <path fill={blue} d="M7 17C7 3 23-5 34 4L11 28Q7 22 7 17" />
          <path fill={red} d="M11 6Q21-4 34 4L23 16Z" />
          <path fill={gold} d="M11 28 34 4l5 6-24 24Z" />
          <circle cx="24" cy="17" r="6.6" fill="white" />
        </g>
      )}
      {name === "chat" && (
        <>
          <path fill="#8165ee" d="M22 2Q23 22 43 24Q23 25 22 46Q20 25 1 24Q20 22 22 2" />
          <path fill={blue} d="M39 0Q40 9 48 10Q40 11 39 20Q38 11 30 10Q38 9 39 0" />
        </>
      )}
      {name === "lab" && (
        <g fill="none" strokeWidth="7">
          <path stroke={blue} d="M14 12C29-11 55 38 24 37S16 13 33 13" />
          <path stroke={green} d="M33 13C58 15 18 66 13 32L12 23" />
          <path stroke={gold} d="M12 24C12 13 16 7 21 7" />
        </g>
      )}
      {name === "scholar" && (
        <g>
          <path fill={blue} d="M2 18 24 4l22 14-22 13Z" />
          <path fill="#2154b8" d="M24 31V4l22 14Z" />
          <path d="M7 21v11" stroke={gold} strokeWidth="3" strokeLinecap="round" />
          <circle cx="24" cy="32" r="12" fill="#8cb8ff" />
          <path d="M12 32a12 12 0 0 1 24 0" fill="#c8e0ff" />
        </g>
      )}
      {name === "resume" && (
        <>
          <path fill={blue} d="M8 6q0-4 4-4h17l11 11v29q0 4-4 4H12q-4 0-4-4Z" />
          <path fill="#92c4ff" d="M29 2v11h11Z" />
          <path fill="none" stroke="white" strokeWidth="2.6" d="M15 21h18m-18 6h18m-18 6h11" />
        </>
      )}
      {name === "search" && (
        <g strokeWidth="7" fill="none">
          <path stroke={blue} d="m31 31 11 11" strokeLinecap="round" />
          {[blue, green, gold, red].map((c, i) => (
            <path key={i} stroke={c} d="M37 21a16 16 0 0 1-16 16" transform={`rotate(${90 * i} 21 21)`} />
          ))}
        </g>
      )}
      {name === "drive" && (
        <>
          <path fill={gold} d="M17 5h14l15 26H32z" />
          <path fill={green} d="M17 5h14L9 43 2 31z" />
          <path fill={blue} d="M2 31h44l-7 12H9z" />
          <path fill="#205ac3" d="M2 31h14L9 43z" />
          <path fill="#f05b34" d="M32 31h14l-7 12z" />
          <path fill="#16864a" d="M17 5h14l-7 12z" />
        </>
      )}
      {name === "projects" && (
        <>
          <rect x="3" y="7" width="22" height="33" rx="5" fill={gold} />
          <rect x="25" y="7" width="20" height="33" rx="5" fill={red} />
          <rect x="3" y="14" width="42" height="29" rx="5" fill={blue} />
          <path fill={green} d="M45 20v18q0 5-5 5H22z" />
          <path
            stroke="white"
            strokeWidth="3.3"
            strokeLinejoin="round"
            strokeLinecap="round"
            fill="none"
            d="m18 23-6 5 6 5m12-10 6 5-6 5"
          />
        </>
      )}
      {name === "images" &&
        [red, blue, green, gold].map((c, i) => (
          <path key={c} fill={c} d="M24 24V2a11 11 0 0 1 0 22Z" transform={`rotate(${i * 90} 24 24)`} />
        ))}
      {name === "stack" &&
        [green, gold, blue].map((c, i) => (
          <path
            key={c}
            fill={c}
            stroke="white"
            strokeWidth="1.5"
            strokeLinejoin="round"
            d="M2 14 24 3l22 11-22 11z"
            transform={`translate(0 ${20 - i * 10})`}
          />
        ))}
    </svg>
  );
}

export function Shortcuts({ onGuide }: { onGuide?: () => void }) {
  const menu = !!onGuide;
  return (
    <nav className={menu ? "app-list" : "dock"} aria-label={menu ? "Portfolio apps" : "Quick links"}>
      {(menu ? appNames : quick).map((name) => (
        <a
          href={appUrl(name)}
          key={name}
          aria-current={appPaths.get(window.location.pathname) === name ? "page" : undefined}
        >
          <span>
            <Glyph name={name} />
          </span>
          {directory[name].label}
        </a>
      ))}
      {onGuide && (
        <button
          className="guide-button"
          type="button"
          aria-haspopup="dialog"
          aria-keyshortcuts="?"
          onClick={onGuide}
        >
          <span>
            <FiHelpCircle className="glyph" color="#7670df" aria-hidden="true" />
          </span>
          Shortcuts
        </button>
      )}
    </nav>
  );
}

export function Launcher({ onGuide }: { onGuide: () => void }) {
  const [open, setOpen] = useState(false);
  const wrap = useRef<HTMLDivElement>(null);
  const btn = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!open) return;
    const outside = (e: Event) => {
      if (!wrap.current?.contains(e.target as Node)) setOpen(false);
    };
    const escape = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        btn.current?.focus();
      }
    };
    document.addEventListener("keydown", escape);
    document.addEventListener("pointerdown", outside);
    document.addEventListener("focusin", outside);
    return () => {
      document.removeEventListener("keydown", escape);
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("focusin", outside);
    };
  }, [open]);
  return (
    <div className="launcher" ref={wrap}>
      <button
        ref={btn}
        type="button"
        className="icon"
        aria-label="Portfolio apps"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
        title="Portfolio apps"
      >
        <svg width="24" height="24" aria-hidden="true">
          {Array.from({ length: 9 }, (_, i) => (
            <circle
              key={i}
              cx={5 + 7 * (i % 3)}
              cy={5 + Math.floor(i / 3) * 7}
              r="2.15"
              fill="currentColor"
            />
          ))}
        </svg>
      </button>
      {open && (
        <Shortcuts
          onGuide={() => {
            setOpen(false);
            btn.current?.focus();
            onGuide();
          }}
        />
      )}
    </div>
  );
}

const stack = Array.from(new Set(PROJECTS.flatMap((p) => p.techStack)))
  .map((tag) => ({ tag, projects: PROJECTS.filter((p) => p.techStack.includes(tag)) }))
  .sort((a, b) => b.projects.length - a.projects.length || a.tag.localeCompare(b.tag));

export function Stack({ onOpen }: { onOpen: (item: ProjectItem) => void }) {
  const [query, setQuery] = useState("");
  const matches = stack.filter((s) => s.tag.toLowerCase().includes(query.trim().toLowerCase()));
  return (
    <section className="catalog">
      <div className="heading">
        <h1>Tech stack</h1>
      </div>
      <div className="field stack-find">
        <input
          aria-label="Filter technologies"
          type="search"
          placeholder="Filter technologies"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </div>
      {matches.length === 0 && (
        <p role="status">
          No matching technologies. <button onClick={() => setQuery("")}>Show all</button>
        </p>
      )}
      {matches.map(({ tag, projects }) => (
        <details key={tag} className="stack-item">
          <summary>
            <strong>{tag}</strong>
            <span>
              {projects.length} {projects.length === 1 ? "project" : "projects"}
            </span>
            <FiChevronDown />
          </summary>
          <div>
            {projects.map((p) => (
              <button key={p.id} onClick={() => onOpen(p)} aria-haspopup="dialog">
                <ProjectArt id={p.id} className="preview" />
                {p.title}
                <FiArrowUpRight />
              </button>
            ))}
          </div>
        </details>
      ))}
    </section>
  );
}
