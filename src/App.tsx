import { lazy, Suspense, useEffect, useLayoutEffect, useRef, useState } from "react";
import {
  FiArrowRight,
  FiArrowDown,
  FiFileText,
  FiGrid,
  FiImage,
  FiMoon,
  FiPlay,
  FiSearch,
  FiSun,
} from "react-icons/fi";
import { BsDice5, BsGithub } from "react-icons/bs";
import { useTheme } from "./shared/theme/ThemeContext";
import { directory, appPaths, appUrl, findApp, profile } from "./directory";
import { useCelebration } from "./features/layout/Celebration";
import Doodle from "./features/layout/Doodle";
import { Launcher, Shortcuts, Stack } from "./Apps";
import { screenNumber } from "./features/projects/screens";
import { matchTrick, tricks, tryTrick, type Trick } from "./features/play/shortcuts";

import Logo from "./features/layout/logo";
import { ProjectCard, ProjectCover, ProjectDialog } from "./features/projects/Projects";
import { PROJECTS, PROJECT_CATEGORIES, getFeaturedProjects, ProjectItem } from "./data/projects";
import SearchBox from "./SearchBox";
import { searchProjects } from "./search";
import { matchPapers, paperLink } from "./data/research";
import "./shared/theme/global.css";
import "./portfolio.css";

const Drive = lazy(() => import("./Drive"));
const Wiki = lazy(() => import("./Wiki"));
const Mail = lazy(() => import("./Mail"));
const Maps = lazy(() => import("./Maps"));
const Stage = lazy(() => import("./Stage"));
const Resume = lazy(() => import("./features/profile/Resume"));
const Scholar = lazy(() => import("./features/profile/Scholar"));
const Ask = lazy(() => import("./Extras"));
const Images = lazy(() => import("./features/projects/Images"));
const PaperRoute = lazy(() => import("./features/play/PaperRoute"));
const Retro = lazy(() => import("./features/play/Retro"));
const Guide = lazy(() => import("./features/play/Guide"));
const categories = [{ slug: "all", label: "All" }, ...PROJECT_CATEGORIES];
const featured = getFeaturedProjects();
const earlier = PROJECTS.filter((project) => !project.featured);

function readRoute() {
  const params = new URLSearchParams(window.location.search);
  const path = window.location.pathname;
  const app = appPaths.get(path === "/index.html" ? "/" : path.replace(/\/$/, "") || "/");
  const home = app === "search";
  const project = app && PROJECTS.find((p) => p.id === params.get("project"));
  return {
    home,
    app: app ?? "search",
    missing: !app,
    query: home ? history.state?.draft || "" : (params.get("q") ?? "").slice(0, 100),
    category: categories.find((c) => c.slug === params.get("category"))?.slug ?? "all",
    project,
    egg: home && !project ? params.get("egg") : null,
    screen: project ? screenNumber(project.id, params.get("screen")) : null,
  };
}

function resultsUrl(query = "", category = "all") {
  const params = new URLSearchParams();
  if (query) params.set("q", query);
  if (category !== "all") params.set("category", category);
  return "/projects" + (params.toString() ? "?" + params : "");
}

export default function App() {
  const { celebrate, celebration } = useCelebration();
  const { darkMode, toggleDarkMode } = useTheme();
  const [route, setRoute] = useState(readRoute);
  const [guide, setGuide] = useState(false);
  const [quiet, setQuiet] = useState(false);
  const { home, app, missing, query, category, project } = route;
  const lab = app === "lab";
  const projects = app === "projects";
  const heading = useRef<HTMLHeadingElement>(null);
  const cardOrigin = useRef<DOMRect>();
  const lastLucky = useRef<string>();
  const visible = home ? featured : searchProjects(query, category);

  useLayoutEffect(() => {
    // A cold visit can resolve the URL fragment before React mounts the project sections.
    const id = location.hash.slice(1);
    if (home && (id === "earlier-projects" || id === "work"))
      document.getElementById(id)?.scrollIntoView({ behavior: "instant" });
  }, [home]);

  useEffect(() => {
    const sync = () => setRoute(readRoute());
    window.addEventListener("popstate", sync);
    return () => window.removeEventListener("popstate", sync);
  }, []);

  useEffect(() => {
    const page = missing
      ? "Page not found"
      : route.egg === "flight"
        ? "Paper Route"
        : route.egg === "1998"
          ? "1998 Edition"
          : (project?.title ?? (home ? "Software portfolio" : directory[app].label));
    document.title = page + " · Jasur Shukurov";
  }, [home, missing, project, app, route.egg]);

  function showResults(text = "", filter = "all", replace = false) {
    const url = resultsUrl(text, filter);
    if (replace) history.replaceState(null, "", url);
    else if (url !== location.pathname + location.search) history.pushState(null, "", url);
    setRoute(readRoute());
    window.scrollTo(0, 0);
  }

  useEffect(() => {
    const egg = tricks.find((trick) => trick.key === route.egg)?.key;
    if (egg && egg !== "flight" && egg !== "1998") {
      history.replaceState(null, "", "/");
      setRoute(readRoute());
      runTrick(egg);
    }
  }, [route.egg]);

  useEffect(() => {
    if (missing || route.egg === "1998") return;
    const shortcuts = (event: KeyboardEvent) => {
      if (
        event.defaultPrevented ||
        event.ctrlKey ||
        event.metaKey ||
        event.altKey ||
        event.repeat ||
        document.querySelector("dialog[open]")
      )
        return;
      if (event.key === "Escape") setQuiet(false);
      if (
        event.key !== "?" ||
        (event.target instanceof HTMLElement &&
          event.target.closest("input,textarea,select,[contenteditable]"))
      )
        return;
      event.preventDefault();
      setGuide(true);
    };
    document.addEventListener("keydown", shortcuts);
    return () => document.removeEventListener("keydown", shortcuts);
  }, [missing, route.egg]);

  function openSurprise(egg: "flight" | "1998") {
    history.pushState({ fromHome: true }, "", "/?egg=" + egg);
    setRoute(readRoute());
  }
  function closeSurprise() {
    if (history.state?.fromHome) history.back();
    else {
      history.replaceState(null, "", "/");
      setRoute(readRoute());
    }
  }

  function runTrick(egg: Trick) {
    if (egg === "flight" || egg === "1998") openSurprise(egg);
    else if (egg === "goal") celebrate();
    else if (matchMedia("(prefers-reduced-motion: reduce)").matches) setQuiet(true);
    else tryTrick(egg);
  }

  function submit() {
    if (home) {
      const text = query.toLowerCase().trim();
      if (/^(\?|help|shortcuts|secrets?|easter eggs?)$/.test(text)) {
        editQuery("");
        setGuide(true);
        return;
      }
      const egg = matchTrick(text);
      if (egg) {
        editQuery("");
        runTrick(egg);
        return;
      }
      const papers = matchPapers(text);
      if (papers.length === 1 && !searchProjects(text, "all").length) {
        location.assign(paperLink(papers[0]));
        return;
      }
      const target = findApp(text);
      const isPage =
        target && [directory[target].label.toLowerCase(), target, appUrl(target).slice(1)].includes(text);
      if (
        target &&
        (isPage ||
          !searchProjects(text, "all").length ||
          ["wiki", "mail", "github", "resume", "lab", "search"].includes(target))
      ) {
        location.assign(appUrl(target));
        return;
      }
    }
    showResults(query.trim(), home ? "all" : category);
    requestAnimationFrame(() => heading.current?.focus({ preventScroll: true }));
  }

  function editQuery(text: string) {
    // Preserve the draft on Back, without putting the keystrokes in the home URL.
    if (home) history.replaceState({ draft: text }, "");
    else history.replaceState(null, "", resultsUrl(text, category));
    setRoute(readRoute());
  }

  function openProject(item: ProjectItem, index: number | null = null, origin?: DOMRect) {
    if (!project) cardOrigin.current = origin;
    const url = new URL(location.href);
    url.searchParams.set("project", item.id);
    if (index === null) url.searchParams.delete("screen");
    else url.searchParams.set("screen", String(index + 1));
    if (project) history.replaceState(history.state, "", url);
    else history.pushState({ ...history.state, fromList: true }, "", url);
    setRoute(readRoute());
  }

  function closeProject() {
    cardOrigin.current = undefined;
    if (history.state?.fromList) history.back();
    else {
      const url = new URL(location.href);
      url.searchParams.delete("project");
      url.searchParams.delete("screen");
      history.replaceState(null, "", url);
      setRoute(readRoute());
      requestAnimationFrame(() => heading.current?.focus({ preventScroll: true }));
    }
  }

  function step(direction: number) {
    const items = projects && visible.length > 1 && project && visible.includes(project) ? visible : PROJECTS;
    const index = items.findIndex((p) => p === project);
    openProject(items[(index + direction + items.length) % items.length]);
  }

  function lucky() {
    const pool = PROJECTS.filter((p) => p.id !== lastLucky.current);
    const item = pool[Math.floor(Math.random() * pool.length)];
    lastLucky.current = item.id;
    openProject(item);
  }

  if (route.egg === "1998")
    return (
      <Suspense
        fallback={
          <div role="status" className="loading">
            Dialing…
          </div>
        }
      >
        <Retro onClose={closeSurprise} />
      </Suspense>
    );
  if (missing)
    return (
      <main className="missing">
        <a href="/" aria-label="Shukurov home" className="wordmark">
          <Logo />
        </a>
        <h1>Page not found</h1>
        <a className="primary action" href="/projects">
          Explore projects <FiArrowRight />
        </a>
      </main>
    );

  const search = (
    <SearchBox home={home} query={query} onChange={editQuery} onSubmit={submit} onOpen={openProject} />
  );
  return (
    <div className={home ? "home" : lab ? "lab" : "results"}>
      <a href="#content" className="skip">
        Skip to content
      </a>
      <header className="bar" id="top">
        <a href="/" className="wordmark" aria-label="Jasur Shukurov home">
          <Logo />
        </a>
        {home && (
          <div className="identity">
            Jasur Shukurov<small>Senior software engineer</small>
          </div>
        )}
        {home && (
          <a className="resume-head" href="/resume" aria-label="Résumé" title="Résumé">
            <FiFileText aria-hidden="true" />
            <span>Résumé</span>
          </a>
        )}
        {home && (
          <a className="github-head" href={profile.github} aria-label="GitHub profile">
            <BsGithub />
            GitHub
          </a>
        )}
        {projects ? (
          search
        ) : (
          <a className="browse" href="/projects">
            <FiGrid aria-hidden="true" />
            Projects
          </a>
        )}
        <Launcher onGuide={() => setGuide(true)} />
        <button
          type="button"
          className="icon theme-toggle"
          aria-label="Dark mode"
          aria-pressed={darkMode}
          title={darkMode ? "Use light mode" : "Use dark mode"}
          onClick={toggleDarkMode}
        >
          {darkMode ? <FiSun /> : <FiMoon />}
        </button>
      </header>
      <main id="content" tabIndex={-1}>
        <Suspense
          fallback={
            <div className="loading" role="status">
              Loading…
            </div>
          }
        >
          {(home || lab) && (
            <section className="intro" aria-label={home ? "Portfolio search" : "Interactive 3D lab"}>
              <div className="topography" aria-hidden="true">
                <svg viewBox="0 0 1440 910" preserveAspectRatio="xMidYMid slice">
                  {Array.from({ length: 23 }, (_, i) => (
                    <path
                      key={i}
                      transform={`translate(${-140 + i * 88} ${i * -21}) rotate(${i * 1.4})`}
                      d="M-70 -480 C-361 -70 294 14 74 342 S-180 670 137 910 S180 1140 -62 1460"
                    />
                  ))}
                </svg>
              </div>
              {lab ? (
                <Stage />
              ) : (
                <div className="search-home">
                  <h1>
                    <span className="sr-only">Jasur Shukurov’s portfolio</span>
                    <button
                      type="button"
                      className="doodle-play"
                      aria-label="Play Paper Route"
                      aria-haspopup="dialog"
                      onClick={() => openSurprise("flight")}
                    >
                      <Doodle />
                      <span>
                        <FiPlay aria-hidden="true" /> Play Paper Route
                      </span>
                    </button>
                  </h1>
                  {search}
                  <div className="actions">
                    <button type="submit" form="project-search" className="primary action">
                      Search site
                    </button>
                    <button type="button" className="action lucky" onClick={lucky}>
                      <BsDice5 aria-hidden="true" />
                      I'm Feeling Lucky
                    </button>
                  </div>
                  <Shortcuts />
                </div>
              )}
              {home && (
                <a className="scroll-link" href="#work">
                  <FiArrowDown aria-hidden="true" /> Selected work
                </a>
              )}
            </section>
          )}
          {app === "mail" && <Mail />}
          {app === "wiki" && <Wiki />}
          {app === "maps" && <Maps />}
          {app === "chat" && <Ask />}
          {app === "resume" && <Resume />}
          {app === "scholar" && <Scholar />}
          {app === "drive" && <Drive onOpen={openProject} />}
          {app === "stack" && <Stack onOpen={openProject} />}
          {app === "images" && <Images onOpen={openProject} />}
          {(home || projects) && (
            <section id="work" className="catalog" aria-label="Project collection">
              {home ? (
                <div className="heading">
                  <h2>Selected work</h2>
                  <a className="view-all" href="/projects">
                    All projects ({PROJECTS.length}) <FiArrowRight />
                  </a>
                </div>
              ) : (
                <>
                  <div className="heading">
                    <h1 ref={heading} tabIndex={-1}>
                      Projects
                    </h1>
                    <span className="count" role="status">
                      {visible.length} {visible.length === 1 ? "project" : "projects"}
                    </span>
                    <a href="/photos" className="gallery-link">
                      <FiImage aria-hidden="true" /> Images
                    </a>
                  </div>
                  <div className="filters" role="group" aria-label="Filter by category">
                    {categories.map((c) => (
                      <button
                        key={c.slug}
                        aria-pressed={category === c.slug}
                        onClick={() => showResults(query, c.slug)}
                      >
                        {c.label}
                      </button>
                    ))}
                  </div>
                </>
              )}
              {visible.length > 0 ? (
                <div className="grid">
                  {visible.map((p, i) => (
                    <ProjectCard
                      key={p.id}
                      project={p}
                      lazy={home || i >= 3}
                      lead={home && i === 0}
                      onOpen={(rect, index) => openProject(p, index, rect)}
                    />
                  ))}
                </div>
              ) : (
                <div className="empty">
                  <FiSearch aria-hidden="true" />
                  <h2>No matching projects</h2>
                  <p>Try another technology or clear your filters.</p>
                  <button className="primary action" onClick={() => showResults()}>
                    Show all projects
                  </button>
                </div>
              )}
              {home && earlier.length > 0 && (
                <section id="earlier-projects" aria-labelledby="earlier-heading">
                  <div className="heading">
                    <h2 id="earlier-heading">Earlier projects</h2>
                    <a href="/photos" className="view-all">
                      All images <FiArrowRight aria-hidden="true" />
                    </a>
                  </div>
                  <div className="earlier-grid">
                    {earlier.map((p) => (
                      <ProjectCover
                        key={p.id}
                        project={p}
                        compact
                        lazy
                        onOpen={(rect) => openProject(p, 0, rect)}
                      />
                    ))}
                  </div>
                </section>
              )}
            </section>
          )}
        </Suspense>
      </main>
      <footer>
        <span>© {new Date().getFullYear()} Jasur Shukurov</span>
        <a href={"mailto:" + profile.email}>{profile.email}</a>
        <a href={profile.github}>GitHub</a>
        <a href={profile.linkedin}>LinkedIn</a>
        <a href="/resume">Résumé</a>
        <a href="/scholar">Research</a>
        <a href={profile.github + "/shukurov.me-portfolio"}>Site source</a>
        <a href="/credits.txt">Credits &amp; GPL‑3.0</a>
        <a href={home ? "#top" : "/"}>{home ? "Back to top ↑" : "Home ↗"}</a>
      </footer>
      {celebration}
      {quiet && !celebration && (
        <div role="status" className="goal quiet">
          <span>Reduced motion is on.</span>
          <a href="/?egg=1998">Try 1998</a>
          <button type="button" aria-label="Dismiss motion notice" onClick={() => setQuiet(false)}>
            ×
          </button>
        </div>
      )}
      {guide && (
        <Suspense fallback={null}>
          <Guide onClose={() => setGuide(false)} />
        </Suspense>
      )}
      {route.egg === "flight" && (
        <Suspense fallback={null}>
          <PaperRoute onClose={closeSurprise} />
        </Suspense>
      )}
      {project && (
        <ProjectDialog
          project={project}
          origin={cardOrigin.current}
          index={route.screen}
          onScreen={(index) => openProject(project, index)}
          onClose={closeProject}
          onNext={() => step(1)}
          onPrevious={() => step(-1)}
          onTag={(tag) => {
            showResults(tag, "all", true);
            requestAnimationFrame(() => heading.current?.focus({ preventScroll: true }));
          }}
        />
      )}
    </div>
  );
}
