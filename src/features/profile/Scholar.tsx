import { useEffect, useState } from "react";
import { FiArrowUpRight, FiBookOpen, FiCheck, FiCode, FiCopy, FiFileText } from "react-icons/fi";
import { Glyph } from "../../Apps";
import { citation, papers, paperUrl, scholarRecord, Paper } from "../../data/research";
import "./scholar.css";

function Illustration({ compression }: { compression: boolean }) {
  return (
    <svg
      className="paper-art"
      viewBox="0 0 240 174"
      aria-hidden="true"
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {compression ? (
        <>
          <rect width="240" height="174" fill="#e0edff" />
          <path d="M0 129 240 28m-240 121L240 48M0 169 240 68M0 109 240 8" stroke="#cbdfff" />
          <g stroke="#173862" strokeWidth="2.5">
            <rect x="34" y="32" width="82" height="112" rx="9" fill="#2457ac" transform="rotate(-11 75 88)" />
            <g className="paper-code">
              <rect x="40" y="33" width="82" height="112" rx="9" fill="white" />
              <path d="M67 53 56 62l11 8m27-17 11 9-11 8m-9-20-9 24" stroke="#226cea" strokeWidth="4" />
              {[88, 101, 114, 127].map((y, i) => (
                <path key={y} d={"M56 " + y + "h14m8 0h" + (i % 2 ? 18 : 28)} strokeWidth="4" />
              ))}
            </g>
            <path d="M131 85h26m-7-8 7 8-7 8" strokeWidth="3.5" />
            <rect x="168" y="61" width="46" height="57" rx="7" fill="#5890fa" />
            <rect x="168" y="56" width="46" height="57" rx="7" fill="#ffcf44" />
            <path d="M187 56v9h8v8h-8v8h8v8h-8" strokeWidth="3" />
            <rect x="184" y="85" width="14" height="14" rx="4" fill="white" />
          </g>
        </>
      ) : (
        <>
          <rect width="240" height="174" fill="#d9f4e6" />
          {[40, 54, 70, 92, 118].map((r) => (
            <circle key={r} cx="124" cy="87" r={r} stroke="#bee7d5" />
          ))}
          <g transform="rotate(10 119 88)" stroke="#113f39" strokeWidth="3">
            <rect x="83" y="25" width="71" height="129" rx="14" fill="#165950" />
            <rect x="83" y="19" width="71" height="129" rx="14" fill="white" />
            <path d="M110 29h17m-17 108h17" />
            <path d="M98 68V55h13m14 0h13v13m0 31v13h-13m-14 0H98V99" stroke="#1f9770" />
            <path d="M101 84h1m7-7v14m9-23v32m9-26v20m8-11v2" stroke="#2867dd" strokeWidth="4.5" />
          </g>
          <g className="paper-pulse" stroke="#1c6863" strokeWidth="4">
            <path d="M65 59q-18 18-6 43m-4-55Q24 72 44 113M176 70q13 23-4 41m19-51q21 35-7 64" />
          </g>
          <path d="M186 21q0 18 17 18-17 1-17 19-2-18-18-19 16 0 18-18Z" fill="#ffae24" />
        </>
      )}
    </svg>
  );
}

function PaperEntry({ paper }: { paper: Paper }) {
  const [status, setStatus] = useState<"idle" | "copied" | "select">("idle");
  const text = citation(paper);
  const url = paperUrl(paper);
  const date = new Intl.DateTimeFormat("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone: "UTC",
  }).format(new Date(paper.date));
  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setStatus("copied");
    } catch {
      setStatus("select");
    }
  }
  return (
    <article
      className="paper-entry"
      id={paper.bibKey}
      aria-labelledby={paper.bibKey + "-title"}
      tabIndex={-1}
    >
      <Illustration compression={paper.category === "cs.IR"} />
      <div>
        <p className="paper-topic">{paper.topic}</p>
        <h2 id={paper.bibKey + "-title"}>
          <a href={url}>{paper.title}</a>
        </h2>
        <p className="paper-byline">
          {paper.author} · <time dateTime={paper.date}>{date}</time> · arXiv:{paper.id}
        </p>
        <p className="paper-description">{paper.description}</p>
        <div className="paper-actions">
          <a href={url}>
            <FiBookOpen aria-hidden="true" /> Abstract<span className="sr-only"> for {paper.title}</span>
          </a>
          <a href={"https://arxiv.org/pdf/" + paper.id}>
            <FiFileText aria-hidden="true" /> PDF<span className="sr-only"> for {paper.title}</span>
          </a>
          <details onToggle={() => setStatus("idle")}>
            <summary>
              <FiCode aria-hidden="true" /> Cite<span className="sr-only"> {paper.title}</span>
            </summary>
            <div className="bib-panel">
              <div className="bib-tools">
                <strong>BibTeX</strong>
                <button type="button" onClick={copy} aria-live="polite">
                  {status === "copied" ? <FiCheck aria-hidden="true" /> : <FiCopy aria-hidden="true" />}
                  {status === "copied" ? "Copied" : "Copy BibTeX"}
                  <span className="sr-only"> for {paper.title}</span>
                </button>
              </div>
              <pre>
                <code>{text}</code>
              </pre>
              {status === "select" && (
                <p role="status">Select the citation above and use your device’s Copy command.</p>
              )}
            </div>
          </details>
        </div>
      </div>
    </article>
  );
}

export default function Scholar() {
  useEffect(() => {
    // The browser may look for the fragment before this page has loaded.
    const followLink = () => {
      const paper = papers.find((p) => "#" + p.bibKey === location.hash);
      if (!paper) return;
      const article = document.getElementById(paper.bibKey);
      article?.focus({ preventScroll: true });
      article?.scrollIntoView({ block: "nearest", behavior: "instant" });
    };
    followLink();
    window.addEventListener("hashchange", followLink);
    return () => window.removeEventListener("hashchange", followLink);
  }, []);
  return (
    <section className="scholar">
      <div className="scholar-heading">
        <Glyph name="scholar" />
        <h1>Scholar</h1>
      </div>
      <div className="scholar-intro">
        <p>Selected preprints</p>
        <a href={scholarRecord}>
          View citation on Google Scholar <FiArrowUpRight aria-hidden="true" />
        </a>
      </div>
      {papers.map((paper) => (
        <PaperEntry key={paper.id} paper={paper} />
      ))}
      <a href="/resume" className="scholar-resume">
        <Glyph name="resume" /> View résumé <FiArrowUpRight aria-hidden="true" />
      </a>
    </section>
  );
}
