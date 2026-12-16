import { expect, test } from "vitest";
import { PROJECTS, PROJECT_CATEGORIES, getFeaturedProjects } from "./data/projects";
import { searchProjects, suggestProjects } from "./search";

const ids = (query: string, category = "all") => searchProjects(query, category).map((project) => project.id);

test("keeps the default order and respects every category", () => {
  expect(searchProjects("   ", "all")).toEqual(PROJECTS);
  for (const { slug } of PROJECT_CATEGORIES) {
    expect(searchProjects("", slug)).toEqual(PROJECTS.filter((p) => p.category === slug));
  }
  expect(ids("React", "web")).toEqual(["paris-travel-guide"]);
  expect(ids("React", "tools")).toEqual([]);
  expect(ids("AI / ML", "ai")).toEqual(["gen-ai-avatars", "car-recognition", "posture-detection"]);
});

test("matches full titles, slugs, categories and technology tags", () => {
  for (const project of PROJECTS) {
    for (const term of [project.title, project.id, project.category, ...project.techStack]) {
      expect(ids(term)).toContain(project.id);
    }
    expect(ids(project.title)[0]).toBe(project.id);
  }
});

test("combines terms in any order and ranks titles above other mentions", () => {
  expect(ids("  React  MAPS ")).toEqual(["paris-travel-guide"]);
  expect(ids("show me projects built with Python and AWS")).toEqual(["reddit-stock-bot"]);
  expect(ids("AI")[0]).toBe("gen-ai-avatars");
  expect(ids("Vite Android")).toEqual([]);
  expect(ids("Java")).not.toContain("poppi-over-the-edge");
});

test("understands aliases, punctuation and partial terms", () => {
  expect(ids("finance bot")).toEqual(["reddit-stock-bot"]);
  expect(ids("mobile apps", "games")).toEqual(["football-quiz", "poppi-over-the-edge"]);
  expect(ids("offline Uzbek")).toEqual(["izohli-lugat"]);
  expect(ids("Lug‘at")).toEqual(["izohli-lugat"]);
  expect(ids("tensorflow.js")).toEqual(["posture-detection"]);
  expect(ids("machine learning")).toContain("gen-ai-avatars");
  expect(ids("postu")).toEqual(["posture-detection"]);
  expect(ids("genai")).toEqual(["gen-ai-avatars"]);
});

test("recovers from a single edit or transposition without guessing unrelated queries", () => {
  for (const term of ["posutre", "postre", "possture", "posturr"]) {
    expect(ids(term)).toEqual(["posture-detection"]);
  }
  expect(ids("xyz")).toEqual([]);
  expect(ids("AI")).not.toContain("paris-travel-guide");
  expect(ids("unrelated query")).toEqual([]);
});

test("suggestions are featured when empty, then reflect the top four hits", () => {
  expect(suggestProjects(" ")).toEqual(getFeaturedProjects().slice(0, 4));
  expect(suggestProjects("android")).toEqual(searchProjects("android", "all").slice(0, 4));
  expect(suggestProjects("unknown")).toEqual([]);
});

test("connects published apps to their aliases and live game", () => {
  expect(ids("Omi")[0]).toBe("jarvis");
  expect(ids("gmat")[0]).toBe("gmat-prep");
  expect(ids("edit run")[0]).toBe("edit-my-run");
  expect(ids("strava")[0]).toBe("edit-my-run");
  for (const query of ["Football Quiz", "football trivia", "soccer", "missing 11", "footballquiz"]) {
    expect(ids(query)[0]).toBe("football-quiz");
  }
  expect(searchProjects("soccer", "games")[0].website).toBe("https://footballtrivia.app/");
});
