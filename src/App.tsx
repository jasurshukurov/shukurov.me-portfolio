import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { FiArrowRight, FiArrowDown, FiGrid, FiMoon, FiSearch, FiSun } from "react-icons/fi";
import { BsDice5, BsGithub } from "react-icons/bs";
import { useTheme } from "./shared/theme/ThemeContext";
import { directory, appPaths, appUrl, findApp, profile } from "./directory";
import { Ask, Resume } from "./Extras";
import { useCelebration } from "./features/layout/Celebration";
import Doodle from "./features/layout/Doodle";
import { Launcher, Shortcuts, Images, Stack } from "./Apps";

import Logo from "./features/layout/logo";
import { ProjectCard, ProjectDialog } from "./features/projects/Projects";
import { PROJECTS, PROJECT_CATEGORIES, getFeaturedProjects, ProjectItem } from "./data/projects";
import SearchBox from "./SearchBox";
import { searchProjects } from "./search";
import "./shared/theme/global.css";
import "./portfolio.css";

const Drive = lazy(() => import("./Drive"));
const Wiki = lazy(() => import("./Wiki"));
const Mail = lazy(() => import("./Mail"));
const Maps = lazy(() => import("./Maps"));
const Stage = lazy(() => import("./Stage"));
const categories = [{ slug: "all", label: "All" }, ...PROJECT_CATEGORIES];
const featured = getFeaturedProjects();

function readRoute() {
  const params = new URLSearchParams(window.location.search);
  const path = window.location.pathname;
  const app = appPaths.get(path === "/index.html" ? "/" : path.replace(/\/$/, "") || "/");
  const home = app === "search";
  return {
    home,
    app: app ?? "search",
    missing: !app,
    query: home ? history.state?.draft || "" : (params.get("q") ?? "").slice(0, 100),
    category: categories.find((c) => c.slug === params.get("category"))?.slug ?? "all",
    project: PROJECTS.find((p) => p.id === params.get("project")),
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
  const { home, app, missing, query, category, project } = route;
  const lab = app === "lab";
  const projects = app === "projects";
  const heading = useRef<HTMLHeadingElement>(null);
  const lastLucky = useRef<string>();
  const visible = home ? featured : searchProjects(query, category);

  useEffect(() => {
    const sync = () => setRoute(readRoute());
    window.addEventListener("popstate", sync);
    return () => window.removeEventListener("popstate", sync);
  }, []);

  useEffect(() => {
    const page = missing
      ? "Page not found"
      : (project?.title ?? (home ? "Software portfolio" : directory[app].label));
    document.title = page + " · Jasur Shukurov";
  }, [home, missing, project, app]);

  function showResults(text = "", filter = "all", replace = false) {
    const url = resultsUrl(text, filter);
    if (replace) history.replaceState(null, "", url);
    else if (url !== location.pathname + location.search) history.pushState(null, "", url);
    setRoute(readRoute());
    window.scrollTo(0, 0);
  }

  useEffect(() => {
    if (home && new URLSearchParams(location.search).get("egg") === "roll") {
      playEgg("roll");
      history.replaceState(null, "", "/");
    }
  }, [home]);

  function playEgg(egg: "roll" | "tilt" | "blink") {
    const el = document.querySelector<HTMLElement>(".search-home")!;
    if (!el || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (egg === "blink") {
      el.animate([{ opacity: 1 }, { opacity: 0.45 }, { opacity: 1 }], { duration: 850, iterations: 2 });
    } else {
      const spin = egg === "roll";
      el.animate(
        [
          { transform: "none" },
          { transform: spin ? "rotate(180deg) scale(.58)" : "rotate(4deg)" },
          { transform: spin ? "rotate(360deg)" : "none" },
        ],
        { duration: spin ? 1300 : 2400, easing: "ease-in-out" },
      );
    }
  }

  function submit() {
    if (home) {
      const text = query.toLowerCase().trim();
      if (/^go+al!*$/.test(text) || text === "konami code") {
        editQuery("");
        celebrate();
        return;
      }
      const egg = /^(do a )?barrel roll$|^z or r twice$/.test(text)
        ? "roll"
        : /^(askew|tilt)$/.test(text)
          ? "tilt"
          : /^(blink html|blink tag|<blink>)$/.test(text)
            ? "blink"
            : undefined;
      if (egg) {
        editQuery("");
        playEgg(egg);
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

  function openProject(item: ProjectItem) {
    const url = new URL(location.href);
    url.searchParams.set("project", item.id);
    if (project) history.replaceState(history.state, "", url);
    else history.pushState({ ...history.state, fromList: true }, "", url);
    setRoute(readRoute());
  }

  function closeProject() {
    if (history.state?.fromList) history.back();
    else {
      history.replaceState(null, "", projects ? resultsUrl(query, category) : appUrl(app));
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
            Jasur Shukurov<small>Software engineer</small>
          </div>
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
        <Launcher />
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
                    <Doodle />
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
                  {visible.map((p) => (
                    <ProjectCard key={p.id} project={p} lazy={home} onOpen={() => openProject(p)} />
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
            </section>
          )}
        </Suspense>
      </main>
      <footer>
        <span>© {new Date().getFullYear()} Jasur Shukurov</span>
        <a href={"mailto:" + profile.email}>{profile.email}</a>
        <a href={profile.github}>GitHub</a>
        <a href={profile.github + "/shukurov.me-portfolio"}>Site source</a>
        <a href="/credits.txt">Credits &amp; GPL‑3.0</a>
        <a href={home ? "#top" : "/"}>{home ? "Back to top ↑" : "Home ↗"}</a>
      </footer>
      {celebration}
      {project && (
        <ProjectDialog
          project={project}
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
