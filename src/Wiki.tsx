import {
  Children,
  cloneElement,
  isValidElement,
  ReactNode,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  FiArrowUp,
  FiArrowUpRight,
  FiBookOpen,
  FiChevronDown,
  FiChevronUp,
  FiList,
  FiPrinter,
  FiSearch,
} from "react-icons/fi";
import { profile } from "./directory";
import "./wiki.css";

const chapters = [
  {
    id: "early-life",
    title: "Early experiments",
    body: (
      <>
        <p>
          Some of Shukurov’s smaller experiments live on Android. One recurring puzzle was how to make
          software useful when the internet connection vanished.{" "}
          <a href="/projects?project=izohli-lugat">Izohli Lug’at</a> puts an entire dictionary on the phone.
          Looking up a word on the subway requires neither a signal nor an elaborate apology from a loading
          spinner.
        </p>
      </>
    ),
  },
  {
    id: "early-deeds",
    title: "Mobile and web development",
    body: (
      <>
        <p>
          His projects often start with a very specific inconvenience. A traveler needs an itinerary between
          Wi-Fi stops. A runner needs to fix a GPS trace without losing the recording. A student has five
          minutes to study, which is four minutes longer than it ought to take to find the next practice
          question.
        </p>
        <p>
          The resulting tools include a{" "}
          <a href="/projects?project=paris-travel-guide">Paris travel planner</a>, a{" "}
          <a href="/projects?project=edit-my-run">workout editor</a> and a{" "}
          <a href="/projects?project=gmat-prep">GMAT practice app</a>.
        </p>
      </>
    ),
  },
  {
    id: "research",
    title: "Computer vision and speech",
    body: (
      <>
        <p>
          In computer vision, the engineer has explored how software can turn a camera frame into a useful
          cue. One experiment reads details from the photo of a car. Another watches for changes in posture.
          Readers who just sat up straighter have successfully completed the demo without installing anything.
        </p>
        <p>
          One <a href="/scholar#shukurov2024accessibility">accessibility preprint</a> describes how a phone
          can read a sign aloud or signal a nearby object through vibration. A second paper explores{" "}
          <a href="/scholar#shukurov2024patternrank">compression for Android backups</a>.
        </p>
        <p>
          Other projects use speech as input. A project called{" "}
          <a href="/projects?project=gen-ai-avatars">Gen AI Avatars</a> uses the timing of spoken sounds to
          animate a face. The visible mouth shape that corresponds to a sound is called a <em>viseme</em>. Try
          saying “map” and “paper” in a mirror. Both words begin with closed lips.
        </p>
      </>
    ),
  },
  {
    id: "legacy",
    title: "The portfolio",
    body: (
      <p>
        Shukurov built this portfolio around the familiar ritual of opening a browser to look something up,
        then forgetting why. A search bar leads to projects, an inbox receives mail from several unreliable
        narrators, and a browser-based <a href="/lab">3D laboratory</a> lets visitors tie a knot in a
        perfectly good tube.
        <sup>
          <a href="#ref-1">[1]</a>
        </sup>
      </p>
    ),
  },
  {
    id: "trivia",
    title: "Trivia",
    body: (
      <ul>
        <li>
          The <a href="/email">inbox</a> includes a message from the future. Its advice about gas station
          sushi remains unverified.
        </li>
        <li>
          Search for <a href="/?egg=roll">do a barrel roll</a> to test the aerodynamic properties of a web
          page.
        </li>
        <li>
          The paper plane above Shukurov’s name has a <a href="/?egg=flight">daily mail route</a>. Finishing
          the trip leaves a receipt in the fictional inbox.
        </li>
        <li>
          In <a href="/projects?project=football-quiz">Football Quiz</a>, recognizing a team’s shirt is
          considerably easier than naming all eleven starters.
        </li>
        <li>
          All the places on the <a href="/maps">map</a> are part of a geography game.
        </li>
      </ul>
    ),
  },
  {
    id: "references",
    title: "References and further reading",
    body: (
      <ol>
        <li id="ref-1">
          <a href="/projects">Project archive</a>, including technical summaries and app screenshots.
        </li>
        <li>
          <a href="/stack">Index of technologies</a> used in the projects.
        </li>
        <li>
          <a href={profile.github} rel="noreferrer">
            Source code on GitHub <FiArrowUpRight aria-hidden="true" />
          </a>
        </li>
      </ol>
    ),
  },
];

const infobox = (
  <aside className="wiki-bio" aria-label="Jasur Shukurov at a glance">
    <strong>Jasur Shukurov</strong>
    <svg viewBox="0 0 250 130" aria-hidden="true">
      <g fill="none" stroke="currentColor" opacity=".38">
        <circle cx="125" cy="65" r="55" />
        <ellipse cx="125" cy="65" rx="35" ry="55" />
        <ellipse cx="125" cy="65" rx="14" ry="55" />
        <path d="M70 65h110m-104-25h98M76 90h98M94 20h62M94 110h62" />
        <ellipse cx="125" cy="65" rx="105" ry="25" transform="rotate(-19 125 65)" />
      </g>
      <path d="M52 31h14m-7-7v14m127 62h12m-6-6v12" stroke="currentColor" strokeWidth="2" />
      <circle fill="#eb5644" cx="42" cy="78" r="4" />
      <circle fill="#edb21d" cx="183" cy="25" r="5" />
      <circle fill="#30a66a" cx="91" cy="101" r="3" />
      <text
        x="122"
        y="87"
        fontSize="67"
        fontFamily="Georgia, serif"
        fontStyle="italic"
        fontWeight="bold"
        textAnchor="middle"
        letterSpacing="-5"
        fill="currentColor"
        stroke="var(--wiki-paper)"
        strokeWidth="6"
        paintOrder="stroke"
      >
        JS
      </text>
    </svg>
    <dl>
      <dt>Occupation</dt>
      <dd>Software engineer</dd>
      <dt>Tools</dt>
      <dd>
        <a href="/stack">Swift, React, Python</a>
      </dd>
      <dt>Fields</dt>
      <dd>
        <a href="#research">Computer vision</a>, mobile software, educational technology
      </dd>
      <dt>Work</dt>
      <dd>
        <a href="/projects">Project archive</a>
      </dd>
    </dl>
  </aside>
);

const article = (
  <>
    <div className="wiki-lead">
      {infobox}
      <div>
        <p>
          <strong>Jasur Shukurov</strong> is a software engineer who builds mobile apps, web tools and
          experiments in <a href="#research">computer vision</a>. His work ranges from an offline dictionary
          to a <a href="/projects?project=jarvis">voice assistant</a> that turns spoken notes into tasks.
        </p>
        <p>
          This entry covers his <a href="#early-deeds">software projects</a>. For the shorter version, see the{" "}
          <a href="/resume">résumé</a>. For a significantly less reliable source, consult the{" "}
          <a href="/chat">portfolio assistant</a>.
        </p>
      </div>
    </div>
    {chapters.map(({ id, title, body }) => (
      <section key={id} aria-labelledby={id}>
        <h2 id={id}>{title}</h2>
        {body}
      </section>
    ))}
    <div className="wiki-categories">
      <strong>Categories</strong>
      <a href="#early-deeds">Android development</a>
      <a href="#research">Machine learning</a>
      <a href="#trivia">Easter eggs</a>
    </div>
  </>
);

// Walk the static article only, keeping links and formatting intact when marking text.
function findMatches(query: string) {
  if (!query) return { content: article, count: 0 };
  const escaped = query.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const pattern = new RegExp("(" + escaped + ")", "gi");
  let count = 0;
  function visit(children: ReactNode): ReactNode {
    return Children.map(children, (child) => {
      if (typeof child === "string") {
        return child.split(pattern).map((part, index) =>
          index % 2 ? (
            <mark key={index} data-match={count++}>
              {part}
            </mark>
          ) : (
            part
          ),
        );
      }
      if (!isValidElement<{ children?: ReactNode }>(child) || !child.props.children || child.type === "svg")
        return child;
      return cloneElement(child, {}, visit(child.props.children));
    });
  }
  const content = visit(article);
  return { content, count };
}

const sizes = ["Small", "Standard", "Large"];

export default function Wiki() {
  const [size, setSize] = useState("Standard");
  const [query, setQuery] = useState("");
  const [match, setMatch] = useState(-1);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState("article");
  const body = useRef<HTMLElement>(null);
  const { content, count } = useMemo(() => findMatches(query.trim()), [query]);

  useEffect(() => {
    const target = document.getElementById(window.location.hash.slice(1));
    if (target && body.current?.contains(target)) target.scrollIntoView();
  }, []);

  useEffect(() => {
    function track() {
      const headings = body.current?.querySelectorAll("h2") || [];
      let section = "article";
      headings.forEach((h) => {
        if (h.getBoundingClientRect().top < 155) section = h.id;
      });
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2) {
        // The final headings may be too close to the end to reach the sticky toolbar.
        const last = document.getElementById(window.location.hash.slice(1));
        const title = last?.closest("section")?.querySelector("h2");
        section = title && title.getBoundingClientRect().top >= 55 ? title.id : "references";
      }
      setActive(section);
    }
    track();
    window.addEventListener("scroll", track, { passive: true });
    window.addEventListener("hashchange", track);
    window.addEventListener("resize", track);
    return () => {
      window.removeEventListener("scroll", track);
      window.removeEventListener("hashchange", track);
      window.removeEventListener("resize", track);
    };
  }, [query, size]);

  function updateQuery(value: string) {
    body.current?.querySelector("mark.current")?.classList.remove("current");
    setQuery(value);
    setMatch(-1);
  }

  function jump(step: number) {
    if (!count) return;
    const next = match < 0 && step < 0 ? count - 1 : (match + step + count) % count;
    body.current?.querySelector("mark.current")?.classList.remove("current");
    const node = body.current?.querySelector(`mark[data-match="${next}"]`);
    node?.classList.add("current");
    node?.scrollIntoView({ block: "center" });
    setMatch(next);
  }

  return (
    <div className="wiki" id="article">
      <div className="wiki-title">
        <h1>Jasur Shukurov</h1>
        <span>
          <FiBookOpen aria-hidden="true" /> From Fakipedia, the portfolio encyclopedia
        </span>
      </div>
      <div className="wiki-tools">
        <form
          role="search"
          aria-label="Article"
          onSubmit={(event) => {
            event.preventDefault();
            jump(1);
          }}
        >
          <FiSearch aria-hidden="true" />
          <input
            type="search"
            aria-label="Search this article"
            placeholder="Search this article"
            value={query}
            maxLength={80}
            onChange={(event) => updateQuery(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Escape") updateQuery("");
              if (event.key === "Enter" && event.shiftKey) {
                event.preventDefault();
                jump(-1);
              }
            }}
          />
          <span role="status">
            {query.trim() &&
              (match < 0
                ? count
                  ? count + (count === 1 ? " match" : " matches")
                  : "No matches"
                : match + 1 + " of " + count)}
          </span>
          <button type="button" aria-label="Previous match" disabled={!count} onClick={() => jump(-1)}>
            <FiChevronUp />
          </button>
          <button type="submit" aria-label="Next match" disabled={!count}>
            <FiChevronDown />
          </button>
        </form>
        <div role="group" aria-label="Article tools">
          {sizes.map((label) => (
            <button
              key={label}
              type="button"
              aria-label={label + " text"}
              aria-pressed={size === label}
              title={label + " text"}
              onClick={() => setSize(label)}
            >
              A
            </button>
          ))}
          <button type="button" aria-label="Print article" onClick={() => window.print()}>
            <FiPrinter aria-hidden="true" />
            Print
          </button>
        </div>
      </div>
      <div className="wiki-layout">
        <nav className="wiki-toc" aria-label="Table of contents">
          <button
            type="button"
            aria-controls="wiki-links"
            aria-expanded={open}
            onClick={() => setOpen(!open)}
          >
            <FiList />
            Contents
            <FiChevronDown />
          </button>
          <strong>Contents</strong>
          <ul id="wiki-links" className={open ? "expanded" : ""}>
            {[{ id: "article", title: "Introduction" }, ...chapters].map(({ id, title }) => (
              <li key={id}>
                <a href={"#" + id} aria-current={active === id ? "location" : undefined}>
                  {title}
                </a>
              </li>
            ))}
          </ul>
          <a href="#article">
            <FiArrowUp aria-hidden="true" /> Back to top
          </a>
        </nav>
        <article ref={body} className="wiki-copy" data-size={size} aria-label="Biography">
          {content}
        </article>
      </div>
    </div>
  );
}
