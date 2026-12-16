import { useLayoutEffect, useRef, useState } from "react";
import {
  FiArrowLeft,
  FiArrowRight,
  FiCheck,
  FiGithub,
  FiLink,
  FiMaximize2,
  FiPlay,
  FiX,
} from "react-icons/fi";
import { ProjectItem, PROJECT_CATEGORIES } from "../../data/projects";
import { ProjectArt } from "./ProjectArt";
import { profile } from "../../directory";
import { screens } from "./screens";
import "./projects.css";

export function ProjectCard({
  project,
  onOpen,
  lazy,
}: {
  project: ProjectItem;
  onOpen: () => void;
  lazy?: boolean;
}) {
  return (
    <article className="project-card">
      <ProjectArt id={project.id} className="project-art" lazy={lazy} />
      <div className="project-card-copy">
        <h2>
          <button type="button" onClick={onOpen} aria-haspopup="dialog">
            {project.title}
            <FiArrowRight aria-hidden="true" />
          </button>
        </h2>
        <p>{project.summary}</p>
        <div className="project-stack">
          {project.techStack.slice(0, 2).map((tag) => (
            <span key={tag}>{tag}</span>
          ))}
          {project.techStack.length > 2 && <span>+{project.techStack.length - 2}</span>}
        </div>
        {project.website && (
          <a
            className="play-now"
            href={project.website}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Play ${project.title}`}
          >
            <FiPlay aria-hidden="true" />
            Play
          </a>
        )}
      </div>
    </article>
  );
}

interface ProjectDialogProps {
  project: ProjectItem;
  onClose: () => void;
  onNext: () => void;
  onPrevious: () => void;
  onTag: (tag: string) => void;
}

export function ProjectDialog({ project, onClose, onNext, onPrevious, onTag }: ProjectDialogProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const link = `${window.location.origin}/projects?project=${encodeURIComponent(project.id)}`;
  const [copy, setCopy] = useState<{ link: string; success: boolean }>();
  const gallery = screens[project.id];
  const [index, setIndex] = useState<number | null>(null);
  const screen = index === null ? undefined : gallery?.[index];
  const view = useRef<HTMLButtonElement>(null);
  const back = useRef<HTMLButtonElement>(null);
  const start = useRef<{ x: number; y: number }>();
  const copied = copy?.link === link && copy.success;
  const fallback = copy?.link === link && !copy.success;

  useLayoutEffect(() => {
    const element = dialog.current!;
    element.showModal();
    return () => element.close();
  }, []);

  useLayoutEffect(() => {
    dialog.current!.scrollTop = 0;
    setCopy(undefined);
    setIndex(null);
  }, [project.id]);

  function advance(by: number) {
    if (gallery && index !== null) setIndex((index + by + gallery.length) % gallery.length);
    else if (by > 0) onNext();
    else onPrevious();
  }

  function toggleGallery() {
    dialog.current!.scrollTop = 0;
    setIndex(screen ? null : 0);
    requestAnimationFrame(() => (screen ? view : back).current?.focus({ preventScroll: true }));
  }

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(link);
      setCopy({ link, success: true });
    } catch {
      setCopy({ link, success: false });
    }
  }

  return (
    <dialog
      ref={dialog}
      aria-labelledby="project-dialog-title"
      className="project-dialog"
      onCancel={(event) => {
        event.preventDefault();
        if (screen) toggleGallery();
        else onClose();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
      onKeyDown={(event) => {
        if (event.target instanceof HTMLInputElement || event.altKey || event.metaKey || event.ctrlKey)
          return;
        if (event.key === "ArrowLeft") advance(-1);
        if (event.key === "ArrowRight") advance(1);
      }}
    >
      <div className="project-details">
        <button type="button" className="project-close" aria-label="Close project" onClick={onClose}>
          <FiX aria-hidden="true" />
        </button>
        {gallery && screen && index !== null ? (
          <section className="screen-view">
            <button ref={back} type="button" onClick={toggleGallery}>
              <FiArrowLeft aria-hidden="true" />
              Details
            </button>
            <h2 id="project-dialog-title">{project.title}</h2>
            <figure
              onTouchStart={(event) => {
                const point = event.touches[0];
                start.current =
                  event.touches.length === 1 ? { x: point.clientX, y: point.clientY } : undefined;
              }}
              onTouchEnd={(event) => {
                const point = event.changedTouches[0];
                if (!start.current || !point) return;
                const dx = point.clientX - start.current.x;
                if (Math.abs(dx) > Math.max(44, Math.abs(point.clientY - start.current.y) * 1.5))
                  advance(dx > 0 ? -1 : 1);
                start.current = undefined;
              }}
            >
              <a
                className="full-screen"
                href={screen.src}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Open full-size screenshot in a new tab. ${screen.caption}`}
              >
                <img key={screen.src} alt={screen.caption} src={screen.src} />
              </a>
              <figcaption aria-live="polite">
                {index + 1} / {gallery.length} · {screen.caption}
              </figcaption>
            </figure>
            <button
              type="button"
              className="screen-prev"
              aria-label="Previous screenshot"
              onClick={() => advance(-1)}
            >
              <FiArrowLeft aria-hidden="true" />
            </button>
            <button
              type="button"
              className="screen-next"
              aria-label="Next screenshot"
              onClick={() => advance(1)}
            >
              <FiArrowRight aria-hidden="true" />
            </button>
          </section>
        ) : (
          <>
            {gallery ? (
              <button
                className="view-screens"
                ref={view}
                type="button"
                onClick={toggleGallery}
                aria-label={`View ${gallery.length} screenshots of ${project.title}`}
              >
                <ProjectArt id={project.id} className="project-art" />
                <span className="view-label">
                  <FiMaximize2 aria-hidden="true" />
                  {gallery.length} screenshots
                </span>
              </button>
            ) : (
              <ProjectArt id={project.id} className="project-art" />
            )}
            <div className="project-details-copy">
              <span className="project-category">
                {PROJECT_CATEGORIES.find((c) => c.slug === project.category)?.label}
              </span>
              <h2 id="project-dialog-title" aria-live="polite">
                {project.title}
              </h2>
              <p>{project.description}</p>
              <div className="project-links">
                {project.website && (
                  <a className="play" href={project.website} target="_blank" rel="noopener noreferrer">
                    <FiPlay aria-hidden="true" />
                    Play game
                  </a>
                )}
                <a href={profile.github + "/" + project.repository} target="_blank" rel="noopener noreferrer">
                  <FiGithub aria-hidden="true" />
                  View on GitHub
                </a>
              </div>
              <h3>Explore by technology</h3>
              <div className="project-stack">
                {project.techStack.map((tag) => (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => onTag(tag)}
                    aria-label={`Show projects using ${tag}`}
                  >
                    {tag}
                  </button>
                ))}
              </div>
              {fallback && (
                <label className="project-link-fallback">
                  Select and copy this link
                  <input readOnly value={link} onFocus={(event) => event.target.select()} />
                </label>
              )}
            </div>
            <div className="project-controls">
              <button type="button" onClick={copyLink} aria-live="polite">
                {copied ? <FiCheck aria-hidden="true" /> : <FiLink aria-hidden="true" />}
                {copied ? "Copied!" : "Copy link"}
              </button>
              <button
                type="button"
                onClick={onPrevious}
                aria-label="Previous project"
                title="Previous project (←)"
              >
                <FiArrowLeft aria-hidden="true" />
              </button>
              <button type="button" onClick={onNext} aria-label="Next project" title="Next project (→)">
                <FiArrowRight aria-hidden="true" />
              </button>
            </div>
          </>
        )}
      </div>
    </dialog>
  );
}
