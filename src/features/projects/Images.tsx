import { CSSProperties, useRef, useState } from "react";
import { FiChevronDown, FiMaximize2, FiSearch, FiX } from "react-icons/fi";
import { PROJECTS, ProjectItem } from "../../data/projects";
import { screens } from "./screens";
import { Preview } from "./Preview";
import "./images.css";

// Interleave the albums so the first rows include different eras and screen sizes.
const frames = PROJECTS.flatMap((project) =>
  screens[project.id].map((screen, index) => ({ project, screen, index })),
).sort((a, b) => a.index - b.index);
export default function Images({ onOpen }: { onOpen: (item: ProjectItem, index: number) => void }) {
  const [album, setAlbum] = useState("");
  const [query, setQuery] = useState("");
  const search = useRef<HTMLInputElement>(null);
  const terms = query.trim().toLowerCase().split(/\s+/);
  const matches = frames.filter(({ screen, project }) => {
    if (album && project.id !== album) return false;
    const text = [screen.caption, project.title, screen.source, ...project.techStack].join(" ").toLowerCase();
    return terms.every((term) => text.includes(term));
  });
  return (
    <section className="catalog photos">
      <div className="heading">
        <h1>Images</h1>
        <span role="status" className="count">
          {matches.length} {matches.length === 1 ? "image" : "images"}
        </span>
      </div>
      <div className="photo-tools">
        <label className="photo-search">
          <FiSearch aria-hidden="true" />
          <input
            ref={search}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search screenshots and captions"
            aria-label="Search screenshots and captions"
            maxLength={100}
          />
        </label>
        <label className="photo-album">
          <select aria-label="Filter by project" value={album} onChange={(e) => setAlbum(e.target.value)}>
            <option value="">All projects</option>
            {PROJECTS.map((project) => (
              <option key={project.id} value={project.id}>
                {project.title}
              </option>
            ))}
          </select>
          <FiChevronDown aria-hidden="true" />
        </label>
      </div>
      {matches.length ? (
        <div className="image-grid">
          {matches.map(({ project, screen, index }, i) => {
            const ratio = screen.width / screen.height;
            return (
              <button
                type="button"
                key={screen.src}
                className="photo-frame"
                style={{ "--ratio": ratio } as CSSProperties}
                aria-haspopup="dialog"
                onClick={() => onOpen(project, index)}
                aria-label={project.title + ". " + screen.caption}
                title={screen.caption}
              >
                <span className="photo-image">
                  <Preview screen={screen} defer={i >= 4} />
                  <FiMaximize2 aria-hidden="true" />
                </span>
                <span className="photo-name">{project.title}</span>
              </button>
            );
          })}
        </div>
      ) : (
        <div className="empty">
          <h2>No matching images</h2>
          <button
            type="button"
            className="action"
            onClick={() => {
              setQuery("");
              setAlbum("");
              search.current?.focus();
            }}
          >
            <FiX /> Clear filters
          </button>
        </div>
      )}
    </section>
  );
}
