import { useEffect, useRef, useState } from "react";
import { FiArrowUp, FiFileText, FiPrinter, FiTrash2 } from "react-icons/fi";
import { profile, directory, findApp } from "./directory";
import { searchProjects } from "./search";
import { PROJECTS } from "./data/projects";
import { Glyph } from "./Apps";
import "./extras.css";

export function Resume() {
  return (
    <section className="docs">
      <div className="docs-bar">
        <FiFileText aria-hidden="true" />
        <span>Project résumé</span>
        <button className="action" onClick={() => window.print()}>
          <FiPrinter />
          Print or save PDF
        </button>
      </div>
      <article className="sheet">
        <h1>{profile.name}</h1>
        <p>Software engineer</p>
        <div className="contact-line">
          <a href={"mailto:" + profile.email}>{profile.email}</a> <a href={profile.github}>GitHub</a>{" "}
          <a href="/about">About</a>
        </div>
        <h2>Focus</h2>
        <p>
          I build mobile apps and web tools for people on the move. My projects include hands-free notes,
          offline study tools and GPS track editing.
        </p>
        <h2>Selected work</h2>
        {PROJECTS.slice(0, 5).map((p) => (
          <div key={p.id}>
            <h3>
              <a href={"/projects?project=" + p.id}>{p.title}</a>
            </h3>
            <p>{p.summary}</p>
            <small>{p.techStack.join(" · ")}</small>
          </div>
        ))}
        <h2>Technical skills</h2>
        <p>Swift, SwiftUI, TypeScript, React, Java, Python, OpenCV, SQLite and AWS Lambda.</p>
      </article>
    </section>
  );
}

type Answer = { body: string; links: { title: string; path: string }[] };
function answer(question: string): Answer {
  const q = question.trim().toLowerCase();
  const page = (body: string, name: keyof typeof directory) => ({
    body,
    links: [{ title: directory[name].label, path: directory[name].path }],
  });
  if (/\b(who is jasur|about (him|jasur|you)|background|bio|author)\b/.test(q))
    return page(
      "Jasur builds tools for iPhone, Android and the web. Fakipedia tells the stories behind the projects.",
      "wiki",
    );
  if (/\b(contact|email|hire|reach|gmail)\b/.test(q))
    return page("Compose a message to Jasur in the demo inbox. Your own email app handles delivery.", "mail");
  if (/\b(resume|cv|experience|résumé)\b/.test(q))
    return page("The project résumé has a printable overview of recent work and skills.", "resume");
  if (/\b(skills|technologies|languages|stack)\b/.test(q))
    return page(
      "Explore the stack by technology to see which projects use Swift, Python, React and more.",
      "stack",
    );
  if (/\b(hi|hello|hey)\b/.test(q))
    return page("Hi! Try asking me about Jarvis, Swift projects or offline apps.", "projects");
  if (/\b(egg|eggs|secret|secrets|fun)\b/.test(q))
    return page(
      "Try “do a barrel roll” or “goooal” in the home search bar. You can also drag the chrome knot around in 3D Lab.",
      "lab",
    );
  if (/\b(football|soccer)\b/.test(q) && /\b(play|try|open|link)\b/.test(q)) {
    const game = PROJECTS.find((p) => p.id === "football-quiz");
    if (game?.website)
      return {
        body: game.description,
        links: [
          { title: "Play Football Quiz", path: game.website },
          { title: "Preview the game", path: "/projects?project=" + game.id },
        ],
      };
  }
  const core = q
    .replace(
      /\b(tell|me|please|show|find|how|the|what|which|are|is|does|did|works?|use|uses|made|jasur|his|can|i|do|you|there|your|s|about|any|have|give|an|a|apps?|with|built|using|on|support|that|of|list|recent|latest)\b/g,
      " ",
    )
    .trim();
  const results = core ? searchProjects(core, "all").slice(0, 3) : [];
  if (results.length)
    return {
      body: results.length === 1 ? results[0].description : "Here are a few projects to explore.",
      links: results.map((p) => ({ title: p.title, path: "/projects?project=" + p.id })),
    };
  const app = findApp(q);
  return app
    ? page("Here’s the closest match in the portfolio.", app)
    : page(
        "I only know what’s in this portfolio. Try a project name, a technology or “How can I contact Jasur?”",
        "projects",
      );
}

export function Ask() {
  const [turns, setTurns] = useState<{ q: string; a: Answer }[]>([]);
  const [draft, setDraft] = useState("");
  const input = useRef<HTMLInputElement>(null);
  const last = useRef<HTMLDivElement>(null);
  useEffect(() => {
    last.current?.scrollIntoView({ block: "nearest" });
  }, [turns]);
  const ask = (q: string) => {
    if (!q.trim()) return;
    setTurns((current) => [...current, { q, a: answer(q) }]);
    setDraft("");
    input.current?.focus({ preventScroll: true });
  };
  return (
    <section className="ask">
      <div className="ask-head">
        <Glyph name="chat" />
        <h1>NotGemini</h1>
        {turns.length > 0 && (
          <button
            className="icon"
            aria-label="Clear conversation"
            onClick={() => {
              setTurns([]);
              input.current?.focus();
            }}
          >
            <FiTrash2 />
          </button>
        )}
      </div>
      <p className="ask-note">A local guide to the portfolio. Questions stay in this tab.</p>
      {!turns.length && (
        <div className="ask-intro">
          <h2>What would you like to explore?</h2>
          <div>
            {["Who is Jasur?", "Show me Swift projects", "How does Jarvis work?", "Any Easter eggs?"].map(
              (q) => (
                <button key={q} onClick={() => ask(q)}>
                  {q}
                </button>
              ),
            )}
          </div>
        </div>
      )}
      <div aria-live="polite" className="turns">
        {turns.map(({ q, a }, i) => (
          <div key={i} ref={i === turns.length - 1 ? last : undefined}>
            <p className="question">{q}</p>
            <p>{a.body}</p>
            <div>
              {a.links.map((l) => (
                <a key={l.path} href={l.path}>
                  {l.title} ↗
                </a>
              ))}
            </div>
          </div>
        ))}
      </div>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          ask(draft);
        }}
        className="ask-form"
      >
        <input
          maxLength={200}
          ref={input}
          aria-label="Ask about the portfolio"
          placeholder="Ask about the portfolio"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
        />
        <button type="submit" aria-label="Ask" className="icon" disabled={!draft.trim()}>
          <FiArrowUp />
        </button>
      </form>
    </section>
  );
}
