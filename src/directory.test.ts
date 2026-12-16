import { expect, test } from "vitest";
import { appNames, appPaths, appUrl, directory, findApp, mailAt, mailFolders, mailUrl } from "./directory";
import { PROJECTS } from "./data/projects";
import { papers, matchPapers, paperUrl, citation, paperLink } from "./data/research";
import { screens, screenNumber } from "./features/projects/screens";

test("every local launcher link has one canonical path", () => {
  for (const name of appNames.filter((name) => appUrl(name).startsWith("/"))) {
    expect(appPaths.get(appUrl(name))).toBe(name);
    expect(findApp(directory[name].label)).toBe(name);
  }
  expect([...appPaths.keys()].every((path) => path.startsWith("/"))).toBe(true);
});

test("old bookmarks reach the matching inbox and article", () => {
  for (const name of mailFolders) {
    expect(appPaths.get(mailUrl(name))).toBe("mail");
    expect(mailAt(mailUrl(name))).toBe(name);
  }
  expect(appPaths.get("/wikipedia")).toBe("wiki");
  expect(findApp("gmail")).toBe("mail");
  expect(findApp("fakipedia")).toBe("wiki");
});

test("the matching paper can be found and cited using the published spelling", () => {
  for (const paper of papers) {
    for (const query of [paperUrl(paper), paper.id, paper.title, paper.topic]) {
      expect(matchPapers(query)).toEqual([paper]);
    }
    expect(citation(paper)).toContain(paper.author);
    expect(citation(paper)).toContain("10.48550/arXiv." + paper.id);
    expect(paperLink(paper)).toBe("/scholar#" + paper.bibKey);
  }
  expect(matchPapers("arXiv")).toEqual(papers);
  expect(matchPapers("")).toEqual([]);
  expect(matchPapers("paper plane")).toEqual([]);
});

test("every project has a gallery with unique assets, captions and thumbnails", () => {
  const ids = PROJECTS.map((p) => p.id);
  expect(Object.keys(screens)).toEqual(ids);
  for (const id of ids) {
    const gallery = screens[id]!;
    expect(gallery.length).toBeGreaterThan(1);
    expect(gallery.every((item) => item.caption && item.src)).toBe(true);
    expect(
      gallery.every((item) => item.preview && item.preview !== item.src && item.width > 0 && item.height > 0),
    ).toBe(true);
    expect(new Set(gallery.map((item) => item.src)).size).toBe(gallery.length);
    expect(new Set(gallery.map((item) => item.caption)).size).toBe(gallery.length);
    expect(screenNumber(id, String(gallery.length))).toBe(gallery.length - 1);
    for (const invalid of [null, "", "NaN", "0", "2.5", "-1", String(gallery.length + 1)])
      expect(screenNumber(id, invalid)).toBeNull();
  }
  expect(new Set(PROJECTS.map((p) => p.repository)).size).toBe(PROJECTS.length);
});
