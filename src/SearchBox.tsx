import { useEffect, useRef, useState } from "react";
import { FiArrowRight, FiSearch, FiX } from "react-icons/fi";
import { ProjectItem } from "./data/projects";
import { matchPapers, paperLink, type Paper } from "./data/research";
import { suggestProjects } from "./search";
import { ProjectArt } from "./features/projects/ProjectArt";
import { AppName, directory, matchApps } from "./directory";
import { Glyph } from "./Apps";

interface Props {
  query: string;
  home: boolean;
  onChange: (query: string) => void;
  onOpen: (project: ProjectItem) => void;
  onSubmit: () => void;
}

export default function SearchBox({ query, home, onChange, onOpen, onSubmit }: Props) {
  const input = useRef<HTMLInputElement>(null);
  const [expanded, setExpanded] = useState(false);
  const [active, setActive] = useState(-1);
  const items: (ProjectItem | AppName | Paper)[] = home
    ? [...matchApps(query).slice(0, 2), ...matchPapers(query), ...suggestProjects(query)].slice(0, 4)
    : [];
  const open = expanded && items.length > 0;

  function close() {
    setActive(-1);
    setExpanded(false);
  }

  useEffect(() => {
    const shortcut = (e: KeyboardEvent) => {
      if (
        e.defaultPrevented ||
        e.altKey ||
        e.metaKey ||
        e.ctrlKey ||
        e.key !== "/" ||
        document.querySelector("dialog[open]") ||
        e.target instanceof HTMLInputElement
      )
        return;
      e.preventDefault();
      input.current?.focus();
      setExpanded(true);
      input.current?.select();
    };
    window.addEventListener("keydown", shortcut);
    return () => window.removeEventListener("keydown", shortcut);
  }, []);

  useEffect(() => {
    if (active >= 0) document.getElementById("match-" + active)?.scrollIntoView({ block: "nearest" });
  }, [active]);

  function change(text: string) {
    setActive(-1);
    setExpanded(true);
    onChange(text);
  }

  function choose(item: ProjectItem | AppName | Paper) {
    close();
    if (typeof item === "string") location.assign(directory[item].path);
    else if ("bibKey" in item) location.assign(paperLink(item));
    else onOpen(item);
  }

  const label = home ? "Search projects and apps" : "Search projects";
  return (
    <form
      className="search"
      id="project-search"
      role="search"
      onSubmit={(e) => {
        e.preventDefault();
        if (open && items[active]) choose(items[active]);
        else {
          close();
          onSubmit();
        }
      }}
    >
      <div className="field">
        <button className="icon submit" type="submit" aria-label={label}>
          <FiSearch />
        </button>
        <input
          type="search"
          role={home ? "combobox" : "searchbox"}
          ref={input}
          autoComplete="off"
          maxLength={100}
          spellCheck={false}
          placeholder={home ? "Search projects, skills or apps" : "Search projects or technologies"}
          aria-label={label}
          aria-expanded={home ? open : undefined}
          aria-autocomplete={home ? "list" : undefined}
          aria-controls={open ? "matches" : undefined}
          aria-activedescendant={open && items[active] ? "match-" + active : undefined}
          value={query}
          onChange={(e) => change(e.target.value)}
          onClick={() => setExpanded(true)}
          onBlur={close}
          onKeyDown={(e) => {
            if (e.nativeEvent.isComposing) return;
            if (e.key === "Escape") {
              e.preventDefault();
              if (open) close();
              else if (query) {
                onChange("");
                close();
              } else input.current?.blur();
            }
            if (home && (e.key === "ArrowDown" || e.key === "ArrowUp")) {
              e.preventDefault();
              setExpanded(true);
              setActive((i) =>
                e.key === "ArrowDown"
                  ? i + 1 >= items.length
                    ? -1
                    : i + 1
                  : i === -1
                    ? items.length - 1
                    : i - 1,
              );
            }
          }}
        />
        {query ? (
          <button
            type="button"
            className="icon clear"
            aria-label="Clear search"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => {
              change("");
              input.current?.focus();
            }}
          >
            <FiX />
          </button>
        ) : (
          <kbd aria-hidden="true">/</kbd>
        )}
      </div>
      {open && (
        <div className="suggestions">
          <div className="hint">{query.trim() ? "Suggestions" : "Featured projects"}</div>
          <ul role="listbox" id="matches" aria-label="Search suggestions">
            {items.map((p, i) => (
              <li
                role="option"
                id={"match-" + i}
                aria-selected={active === i}
                key={typeof p === "string" ? p : p.id}
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => choose(p)}
              >
                {typeof p === "string" ? (
                  <>
                    <Glyph name={p} />
                    <span>{directory[p].label}</span>
                  </>
                ) : "bibKey" in p ? (
                  <>
                    <Glyph name="scholar" />
                    <span className="paper-suggestion">
                      <small>arXiv · {p.id}</small>
                      {p.title}
                    </span>
                  </>
                ) : (
                  <>
                    <ProjectArt id={p.id} className="preview" />
                    <span>{p.title}</span>
                  </>
                )}
                <FiArrowRight />
              </li>
            ))}
          </ul>
        </div>
      )}
    </form>
  );
}
