import { useEffect, useRef, useState } from "react";
import { FiArrowUp, FiTrash2 } from "react-icons/fi";
import { directory, findApp } from "./directory";
import { searchProjects } from "./search";
import { PROJECTS } from "./data/projects";
import { matchPapers, paperLink } from "./data/research";
import { Glyph } from "./Apps";
import "./extras.css";

type Answer = { body: string; links: { title: string; path: string }[] };
function answer(question: string): Answer {
  const q = question.trim().toLowerCase();
  const page = (body: string, name: keyof typeof directory) => ({
    body,
    links: [{ title: directory[name].label, path: directory[name].path }],
  });
  const papers = matchPapers(q);
  if (papers.length === 1 && !/\bprojects?\b/.test(q) && !searchProjects(q, "all").length) {
    const paper = papers[0];
    return {
      body: paper.description,
      links: [{ title: "Read the preprint and cite it", path: paperLink(paper) }],
    };
  }
  if (
    /\b(papers?(?! (?:plane|route))|research|arxiv|publications?|preprints?|scholar|patternrank|huffman|compression|accessibility|blind)\b/.test(
      q,
    )
  )
    return page(
      "Read about real-time audio and vibration cues for blind users, or how PatternRank compresses repeated data in Android backups.",
      "scholar",
    );
  if (/\b(who is jasur|about (him|jasur|you)|background|bio|author)\b/.test(q))
    return page(
      "Jasur builds tools for iPhone, Android and the web. Fakipedia tells the stories behind the projects.",
      "wiki",
    );
  if (/\b(contact|email|hire|reach|gmail)\b/.test(q))
    return page("Compose a message to Jasur in the demo inbox. Your own email app handles delivery.", "mail");
  if (/\b(resume|cv|experience|résumé|jobs?|career|linkedin|employers?|robinhood|amazon)\b/.test(q))
    return page(
      "Jasur’s résumé covers his engineering roles, projects and technical skills. You can also save it as a PDF.",
      "resume",
    );
  if (/\b(skills|technologies|languages|stack)\b/.test(q))
    return page(
      "Explore the stack by technology to see which projects use Swift, Python, React and more.",
      "stack",
    );
  if (/\b(hi|hello|hey)\b/.test(q))
    return page("Hi! Try asking me about Jarvis, Swift projects or offline apps.", "projects");
  if (/\b(eggs?|secrets?|fun|flight|paper plane|paper route|1998|retro)\b/.test(q))
    return {
      body: "Tap the homepage logo to fly the paper plane. Catch letters, then check your demo inbox for a clue. Or try “goooal” in the home search bar.",
      links: [
        { title: "Play Paper Route", path: "/?egg=flight" },
        { title: "Travel to 1998", path: "/?egg=1998" },
        { title: "Roll the page", path: "/?egg=roll" },
      ],
    };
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

export default function Ask() {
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
