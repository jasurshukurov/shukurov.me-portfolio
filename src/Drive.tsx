import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { FiArrowDown, FiArrowUp, FiFolder, FiHardDrive, FiSearch, FiStar, FiX } from "react-icons/fi";
import { PROJECTS, PROJECT_CATEGORIES, ProjectItem } from "./data/projects";
import { ProjectArt } from "./features/projects/ProjectArt";
import { searchProjects } from "./search";
import "./drive.css";

const storageKey = "portfolio.drive.starred";
const folders = PROJECT_CATEGORIES.map((category) => ({
  ...category,
  count: PROJECTS.filter((project) => project.category === category.slug).length,
}));

function readStars(): string[] {
  try {
    const ids = JSON.parse(localStorage.getItem(storageKey) ?? "[]");
    if (Array.isArray(ids)) return PROJECTS.map((p) => p.id).filter((id) => ids.includes(id));
  } catch {
    /* Private browsing can disable local storage. */
  }
  return [];
}

export default function Drive({ onOpen }: { onOpen: (project: ProjectItem) => void }) {
  const [stars, setStars] = useState(readStars);
  const [temporary, setTemporary] = useState(false);
  const [starred, setStarred] = useState(false);
  const [category, setCategory] = useState("all");
  const [query, setQuery] = useState("");
  const [ascending, setAscending] = useState(true);
  const search = useRef<HTMLInputElement>(null);
  const list = useRef<HTMLTableSectionElement>(null);

  useEffect(() => {
    if (temporary) return;
    const refresh = (event: StorageEvent | PageTransitionEvent) => {
      if (!("key" in event) || event.key === storageKey || event.key === null) setStars(readStars());
    };
    window.addEventListener("storage", refresh);
    window.addEventListener("pageshow", refresh);
    return () => {
      window.removeEventListener("storage", refresh);
      window.removeEventListener("pageshow", refresh);
    };
  }, [temporary]);

  const current = folders.find((f) => f.slug === category);
  const results = searchProjects(query, category)
    .filter((p) => !starred || stars.includes(p.id))
    .sort((a, b) => (ascending ? 1 : -1) * a.title.localeCompare(b.title, "en"));

  function switchView(onlyStars: boolean) {
    setStarred(onlyStars);
    setCategory("all");
    setQuery("");
  }

  function focusRow(index: number, star = false) {
    list.current?.rows[index]
      ?.querySelector<HTMLButtonElement>(star ? ".drive-star" : ".drive-open")
      ?.focus();
  }

  function toggle(id: string, index: number) {
    const currentStars = temporary ? stars : readStars();
    const next = stars.includes(id)
      ? currentStars.filter((s) => s !== id)
      : Array.from(new Set([...currentStars, id]));
    setStars(next);
    try {
      localStorage.setItem(storageKey, JSON.stringify(next));
      setTemporary(false);
    } catch {
      setTemporary(true);
    }
    // Removing a favorite from Starred removes its button, too.
    if (starred) {
      requestAnimationFrame(() => {
        if (results.length === 1) search.current?.focus();
        else focusRow(Math.min(index, results.length - 2), true);
      });
    }
  }

  function navigate(event: KeyboardEvent<HTMLTableRowElement>, index: number) {
    if (event.metaKey || event.altKey || event.ctrlKey || event.shiftKey) return;
    let star = (event.target as HTMLElement).classList.contains("drive-star");
    switch (event.key) {
      case "ArrowDown":
        index = Math.min(index + 1, results.length - 1);
        break;
      case "ArrowUp":
        index = Math.max(index - 1, 0);
        break;
      case "ArrowRight":
        star = true;
        break;
      case "ArrowLeft":
        star = false;
        break;
      case "Home":
        index = 0;
        break;
      case "End":
        index = results.length - 1;
        break;
      default:
        return;
    }
    event.preventDefault();
    focusRow(index, star);
  }

  return (
    <section className="drive" aria-labelledby="drive-title">
      <h1 id="drive-title">
        <svg width="36" height="32" viewBox="0 0 36 32" aria-hidden="true">
          <path fill="#0f9d58" d="M12 1h12L6 31 0 21Z" />
          <path fill="#fbbc04" d="M12 1h12l12 20H24Z" />
          <path fill="#4285f4" d="M0 21h36l-6 10H6Z" />
          <path fill="#1967d2" d="M0 21h12L6 31Z" />
          <path fill="#ea4335" d="M24 21h12l-6 10Z" />
          <path fill="#188038" d="M12 1h12l-6 10Z" />
        </svg>
        Drive
      </h1>
      <div className="drive-search" role="search">
        <FiSearch aria-hidden="true" />
        <input
          ref={search}
          type="search"
          placeholder="Search in Drive"
          aria-label="Search in Drive"
          autoComplete="off"
          value={query}
          maxLength={100}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => {
            if (e.nativeEvent.isComposing) return;
            if (e.key === "Escape") {
              e.preventDefault();
              setQuery("");
            }
            if (e.key === "ArrowDown" || e.key === "Enter") {
              e.preventDefault();
              focusRow(0);
            }
          }}
        />
        {query && (
          <button
            type="button"
            aria-label="Clear Drive search"
            onClick={() => {
              setQuery("");
              search.current?.focus();
            }}
          >
            <FiX aria-hidden="true" />
          </button>
        )}
      </div>
      <nav className="drive-nav" aria-label="Drive views">
        <button type="button" aria-pressed={!starred} onClick={() => switchView(false)}>
          <FiHardDrive aria-hidden="true" />
          My Drive
        </button>
        <button type="button" aria-pressed={starred} onClick={() => switchView(true)}>
          <FiStar aria-hidden="true" />
          Starred <span>{stars.length}</span>
        </button>
      </nav>
      <div className="drive-content">
        <div className="drive-heading">
          <h2>{starred ? "Starred" : (current?.label ?? "My Drive")}</h2>
          <span role="status">
            {results.length} {results.length === 1 ? "project" : "projects"}
          </span>
        </div>
        {!starred && (
          <div role="group" aria-label="Project folders" className="drive-folders">
            {folders.map((folder) => (
              <button
                type="button"
                key={folder.slug}
                aria-pressed={folder.slug === category}
                onClick={() => setCategory(folder.slug === category ? "all" : folder.slug)}
              >
                <FiFolder aria-hidden="true" />
                {folder.label} <span>{folder.count}</span>
              </button>
            ))}
          </div>
        )}
        {results.length ? (
          <table className="drive-list" aria-label="Portfolio projects">
            <thead>
              <tr>
                <th scope="col" aria-sort={ascending ? "ascending" : "descending"}>
                  <button type="button" onClick={() => setAscending((value) => !value)}>
                    Name {ascending ? <FiArrowUp aria-hidden="true" /> : <FiArrowDown aria-hidden="true" />}
                  </button>
                </th>
                <th scope="col" className="drive-folder">
                  Folder
                </th>
                <th scope="col" className="drive-tech">
                  Technology
                </th>
                <th scope="col" className="drive-actions">
                  <span className="sr-only">Starred</span>
                </th>
              </tr>
            </thead>
            <tbody ref={list}>
              {results.map((p, index) => (
                <tr key={p.id} onKeyDown={(e) => navigate(e, index)}>
                  <td>
                    <button
                      type="button"
                      className="drive-open"
                      onClick={() => onOpen(p)}
                      aria-haspopup="dialog"
                    >
                      <ProjectArt id={p.id} className="drive-preview" />
                      {p.title}
                    </button>
                  </td>
                  <td className="drive-folder">{folders.find((f) => f.slug === p.category)?.label}</td>
                  <td className="drive-tech">{p.techStack.slice(0, 2).join(", ")}</td>
                  <td>
                    <button
                      type="button"
                      className="drive-star"
                      aria-label={"Star " + p.title}
                      aria-pressed={stars.includes(p.id)}
                      onClick={() => toggle(p.id, index)}
                      title={stars.includes(p.id) ? "Remove from Starred" : "Add to Starred"}
                    >
                      <FiStar aria-hidden="true" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <div className="drive-empty">
            {starred && !stars.length ? (
              <>
                <FiStar aria-hidden="true" />
                <h3>No starred projects yet</h3>
                <p>Select the star beside a project to keep it here.</p>
              </>
            ) : (
              <>
                <FiSearch aria-hidden="true" />
                <h3>No matching projects</h3>
                <p>Try a project name or technology.</p>
              </>
            )}
            <button
              type="button"
              onClick={() => {
                switchView(false);
                search.current?.focus();
              }}
            >
              Show all projects
            </button>
          </div>
        )}
        <p className="drive-note" role="status">
          {temporary
            ? "Storage is unavailable. Stars will reset when you leave Drive."
            : "Stars are saved in this browser."}
        </p>
      </div>
    </section>
  );
}
