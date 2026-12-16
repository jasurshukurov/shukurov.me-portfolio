import { FiDownload, FiPrinter } from "react-icons/fi";
import { Glyph } from "../../Apps";
import { PROJECTS } from "../../data/projects";
import { roles } from "../../data/experience";
import { papers, paperUrl } from "../../data/research";
import { profile } from "../../directory";
import "./resume.css";

export default function Resume() {
  return (
    <section className="docs">
      <div className="docs-bar">
        <Glyph name="resume" />
        <span>Résumé</span>
        <button type="button" className="action" onClick={() => window.print()}>
          <FiPrinter aria-hidden="true" /> Print
        </button>
        <a className="primary action" href="/resume.pdf" download="Jasur-Shukurov-Resume.pdf">
          <FiDownload aria-hidden="true" /> Download PDF
        </a>
      </div>
      <article className="sheet">
        <h1>{profile.name}</h1>
        <p className="sheet-title">Senior software engineer</p>
        <div className="contact-line">
          <a href={"mailto:" + profile.email}>{profile.email}</a>
          <a href={profile.linkedin}>LinkedIn</a>
          <a href={profile.github}>GitHub</a>
          <a href="/">shukurov.me</a>
        </div>
        <h2>Experience</h2>
        {roles.map(({ employer, title, dates, detail }) => (
          <section className="sheet-role" key={employer + dates}>
            <h3>{employer}</h3>
            <span>{dates}</span>
            <strong>{title}</strong>
            <p>{detail}</p>
          </section>
        ))}
        <h2>Selected projects</h2>
        {PROJECTS.filter((p) => p.featured).map((p) => (
          <div className="sheet-project" key={p.id}>
            <h3>
              <a href={"/projects?project=" + p.id}>{p.title}</a>
            </h3>{" "}
            <span>{p.summary}</span>
          </div>
        ))}
        <h2>Research</h2>
        <ul className="sheet-papers">
          {papers.map((paper) => (
            <li key={paper.id}>
              <a href={paperUrl(paper)}>{paper.title}</a> <span>arXiv:{paper.id}</span>
            </li>
          ))}
        </ul>
        <h2>Technical skills</h2>
        <p>Java, Python, Swift, TypeScript, Android, SwiftUI, React, Spring Boot, AWS and TensorFlow.</p>
      </article>
    </section>
  );
}
