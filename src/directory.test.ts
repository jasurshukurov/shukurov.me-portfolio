import { expect, test } from "vitest";
import { appNames, appPaths, appUrl, directory, findApp, mailAt, mailFolders, mailUrl } from "./directory";
import { PROJECTS } from "./data/projects";
import { screens } from "./features/projects/screens";

test("every local launcher link has one canonical path", () => {
  for (const name of appNames.filter((name) => name !== "github")) {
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

test("galleries have unique assets and captions and belong to the featured projects", () => {
  const ids = PROJECTS.filter((p) => p.featured).map((p) => p.id);
  expect(Object.keys(screens)).toEqual(ids);
  for (const id of ids) {
    const gallery = screens[id]!;
    expect(gallery.length).toBeGreaterThan(1);
    expect(gallery.every((item) => item.caption && item.src)).toBe(true);
    expect(gallery.slice(0, 2).every((item) => item.preview && item.preview !== item.src)).toBe(true);
    expect(new Set(gallery.map((item) => item.src)).size).toBe(gallery.length);
  }
  expect(new Set(PROJECTS.map((p) => p.repository)).size).toBe(PROJECTS.length);
});
