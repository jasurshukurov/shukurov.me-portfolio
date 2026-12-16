import { useLayoutEffect, useRef, useState } from "react";
import {
  FiArrowLeft,
  FiArrowRight,
  FiCheck,
  FiGithub,
  FiImage,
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

function galleryLabels(id: string) {
  const gallery = screens[id];
  const count = gallery.length;
  const kind = gallery.some((frame) => frame.source === "Sample output")
    ? "examples"
    : gallery.some((frame) => frame.source === "Offline UI preview")
      ? "previews"
      : "screenshots";
  const full = count + " " + kind;
  return { full, badge: kind === "screenshots" ? count : full };
}

export function ProjectCover({
  project,
  onOpen,
  lazy,
  compact,
}: {
  project: ProjectItem;
  onOpen: (rect: DOMRect) => void;
  lazy?: boolean;
  compact?: boolean;
}) {
  const { full, badge } = galleryLabels(project.id);
  return (
    <button
      className="project-cover"
      type="button"
      aria-haspopup="dialog"
      aria-label={`${project.title}. View ${full}`}
      onClick={(event) => onOpen(event.currentTarget.getBoundingClientRect())}
    >
      <ProjectArt id={project.id} className="project-art" lazy={lazy} showScreens />
      {compact ? (
        <span className="cover-title">
          {project.title} <FiMaximize2 aria-hidden="true" />
        </span>
      ) : (
        <span className="frame-count" aria-hidden="true">
          <FiImage /> {badge}
        </span>
      )}
    </button>
  );
}

export function ProjectCard({
  project,
  onOpen,
  lazy,
  lead,
}: {
  project: ProjectItem;
  onOpen: (rect?: DOMRect, index?: number) => void;
  lazy?: boolean;
  lead?: boolean;
}) {
  return (
    <article className={lead ? "project-card lead-project" : "project-card"}>
      <ProjectCover project={project} lazy={lazy && !lead} onOpen={(rect) => onOpen(rect, 0)} />
      <div className="project-card-copy">
        {lead && <div className="lead-platform">iPhone · Voice assistant</div>}
        <h2>
          <button
            type="button"
            onClick={(event) => onOpen(event.currentTarget.closest(".project-card")?.getBoundingClientRect())}
            aria-haspopup="dialog"
          >
            {project.title}
            <FiArrowRight aria-hidden="true" />
          </button>
        </h2>
        <p>{project.summary}</p>
        {lead && (
          <p className="lead-detail">
            Speak into your phone or pair an Omi pendant. Review the draft before passing it to another app.
          </p>
        )}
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
  origin?: DOMRect;
  index: number | null;
  onScreen: (index: number | null) => void;
  onClose: () => void;
  onNext: () => void;
  onPrevious: () => void;
  onTag: (tag: string) => void;
}

export function ProjectDialog({
  project,
  origin,
  index,
  onScreen,
  onClose,
  onNext,
  onPrevious,
  onTag,
}: ProjectDialogProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const base = window.location.origin;
  const link =
    index === null
      ? base + "/projects?project=" + project.id
      : base + "/photos?project=" + project.id + "&screen=" + (index + 1);
  const [copy, setCopy] = useState<{ link: string; success: boolean }>();
  const gallery = screens[project.id];
  const { full: label } = galleryLabels(project.id);
  const visitedDetails = useRef(false);
  const screen = index === null ? undefined : gallery?.[index];
  const view = useRef<HTMLButtonElement>(null);
  const title = useRef<HTMLHeadingElement>(null);
  const previousId = useRef(project.id);
  const back = useRef<HTMLButtonElement>(null);
  const start = useRef<{ x: number; y: number }>();
  const copied = copy?.link === link && copy.success;
  const fallback = copy?.link === link && !copy.success;

  useLayoutEffect(() => {
    const element = dialog.current!;
    element.showModal();
    if (origin && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const target = element.getBoundingClientRect();
      const x = origin.x + origin.width / 2 - target.x - target.width / 2;
      const y = origin.y - target.y;
      const scale = Math.min(origin.width / target.width, 1.12);
      element.animate(
        [
          {
            transform: "translate(" + x + "px," + y + "px) scale(" + scale + ")",
            transformOrigin: "top center",
            opacity: 0.45,
          },
          { transform: "translate(0,0) scale(1)", transformOrigin: "top center", opacity: 1 },
        ],
        { duration: 410, easing: "cubic-bezier(.16,.86,.22,1)" },
      );
    }
    return () => element.close();
  }, []);

  useLayoutEffect(() => {
    dialog.current!.scrollTop = 0;
    if (!screen) visitedDetails.current = true;
    setCopy(undefined);
    if (previousId.current !== project.id) title.current?.focus({ preventScroll: true });
    previousId.current = project.id;
  }, [project.id, !!screen]);

  function advance(by: number) {
    if (gallery && index !== null) onScreen((index + by + gallery.length) % gallery.length);
    else if (by > 0) onNext();
    else onPrevious();
  }

  function toggleGallery() {
    dialog.current!.scrollTop = 0;
    onScreen(screen ? null : 0);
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
      data-from-card={origin ? "" : undefined}
      aria-labelledby="project-dialog-title"
      className={screen ? "project-dialog showing-screen" : "project-dialog"}
      onCancel={(event) => {
        event.preventDefault();
        if (screen && visitedDetails.current) toggleGallery();
        else onClose();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
      onKeyDown={(event) => {
        if (event.target instanceof HTMLInputElement || event.altKey || event.metaKey || event.ctrlKey)
          return;
        if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
          event.preventDefault();
          advance(event.key === "ArrowLeft" ? -1 : 1);
        }
        if (screen && (event.key === "Home" || event.key === "End")) {
          event.preventDefault();
          onScreen(event.key === "Home" ? 0 : gallery.length - 1);
        }
      }}
    >
      <div className="project-details">
        <button type="button" className="project-close" aria-label="Close project" onClick={onClose}>
          <FiX aria-hidden="true" />
        </button>
        {gallery && screen && index !== null ? (
          <section
            className={screen.width / screen.height > 0.73 ? "screen-view screen-wide" : "screen-view"}
            aria-label="Project images"
            aria-roledescription="carousel"
          >
            <div className="screen-actions">
              <button ref={back} type="button" onClick={toggleGallery}>
                <FiArrowLeft aria-hidden="true" />
                Details
              </button>
              <a
                className="open-image"
                href={screen.src}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Open full-size image in a new tab"
                title="Open full-size image in a new tab"
              >
                <FiMaximize2 aria-hidden="true" />
                <span>Full size</span>
              </a>
              <button
                className="copy-screen"
                type="button"
                aria-label={copied ? "Copied screenshot link" : "Copy link to screenshot"}
                onClick={copyLink}
                aria-live="polite"
                title="Copy screenshot link"
              >
                {copied ? <FiCheck aria-hidden="true" /> : <FiLink aria-hidden="true" />}
                <span>{copied ? "Copied" : "Copy link"}</span>
              </button>
            </div>
            {fallback && (
              <label className="project-link-fallback">
                Select and copy this link
                <input readOnly value={link} onFocus={(e) => e.currentTarget.select()} />
              </label>
            )}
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
              onTouchCancel={() => {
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
                <img
                  key={screen.src}
                  alt={screen.caption}
                  width={screen.width}
                  height={screen.height}
                  src={screen.src}
                />
              </a>
              <figcaption aria-live="polite">
                <span>
                  {index + 1} / {gallery.length}
                </span>{" "}
                · {screen.caption}
                {screen.source && <small>{screen.source}</small>}
              </figcaption>
            </figure>
            <div className="screen-controls">
              <button
                type="button"
                className="screen-prev"
                aria-label="Previous screenshot"
                onClick={() => advance(-1)}
              >
                <FiArrowLeft aria-hidden="true" />
              </button>
              {gallery.map((item, i) => (
                <button
                  type="button"
                  key={item.src}
                  className="screen-jump"
                  aria-label={"Show image " + (i + 1) + ". " + item.caption}
                  title={item.caption}
                  aria-current={i === index ? "true" : undefined}
                  onClick={() => onScreen(i)}
                />
              ))}
              <button
                type="button"
                className="screen-next"
                aria-label="Next screenshot"
                onClick={() => advance(1)}
              >
                <FiArrowRight aria-hidden="true" />
              </button>
            </div>
          </section>
        ) : (
          <>
            {gallery ? (
              <button
                className="view-screens"
                ref={view}
                type="button"
                onClick={toggleGallery}
                aria-label={`View ${label} of ${project.title}`}
              >
                <ProjectArt id={project.id} className="project-art" showScreens />
                <span className="view-label">
                  <FiMaximize2 aria-hidden="true" />
                  {label}
                </span>
              </button>
            ) : (
              <ProjectArt id={project.id} className="project-art" />
            )}
            <div className="project-details-copy">
              <span className="project-category">
                {PROJECT_CATEGORIES.find((c) => c.slug === project.category)?.label}
              </span>
              <h2 id="project-dialog-title" ref={title} tabIndex={-1}>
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
