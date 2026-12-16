// Generate the cards used when people share the site. All artwork comes from the local build.
import { chromium } from "playwright";
import { copyFile } from "node:fs/promises";
import { origin, previewPage } from "./build-preview.mjs";
import { profile } from "../src/directory.ts";
import { papers } from "../src/data/research.ts";
import { getFeaturedProjects } from "../src/data/projects.ts";

const featured = getFeaturedProjects().map((project) => project.id);

const browser = await chromium.launch({ timeout: 90000 });
try {
  const page = await previewPage(browser, { viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
  const capture = async (file) => {
    await page.evaluate(async () => {
      await document.fonts.ready;
      await Promise.all(
        [...document.images]
          .filter((img) => img.getBoundingClientRect().top < innerHeight)
          .map((img) => img.decode()),
      );
    });
    await page.screenshot({ path: "build/" + file });
    await copyFile("build/" + file, "public/" + file);
  };
  await page.goto(origin);
  await page.locator(".search-home").waitFor();
  await capture("preview.png");
  for (const name of ["projects", "scholar", "resume", "photos"]) {
    await page.goto(origin + "/" + name);
    await page
      .locator(
        { projects: ".project-card", scholar: ".paper-entry", resume: ".sheet", photos: ".image-grid" }[name],
      )
      .first()
      .waitFor();
    if (name === "projects") {
      for (const id of featured) {
        const cover = page.locator(`.project-card .art-${id}`);
        await cover.scrollIntoViewIfNeeded();
        await cover.locator("img[src]:first-child").waitFor();
      }
    } else if (name === "photos") {
      await page.locator(".photo-frame").nth(11).scrollIntoViewIfNeeded();
      await page.locator(".photo-frame").nth(11).locator("img[src]").waitFor();
      await page.evaluate(() => window.scrollTo(0, 0));
    }
    await page.addStyleTag({ path: "scripts/previews.css" });
    await page.evaluate(
      ({ name, profile, papers, featured }) => {
        const frame = document.createElement("main");
        frame.className = "sharing " + name + "-card";
        function add(parent, tag, text) {
          const child = document.createElement(tag);
          if (text) child.textContent = text;
          parent.append(child);
          return child;
        }
        const header = add(frame, "header");
        header.append(document.querySelector(".wordmark svg").cloneNode(true));
        if (name !== "resume") add(header, "span", profile.name);
        add(header, "small", "shukurov.me/" + name);
        const h1 = add(frame, "h1");
        if (name === "projects") {
          h1.textContent = "Selected work";
          const row = add(frame, "section");
          for (const id of featured) {
            const phone = document.querySelector(`.project-card .art-${id} img:first-child`);
            row.append(phone.cloneNode(true));
          }
          if (row.children.length !== 4) throw Error("Refresh the four featured apps in the sharing card.");
        } else if (name === "photos") {
          h1.textContent = "Project gallery";
          const row = add(frame, "section");
          for (const title of ["JARVIS", "Poppi Over the Edge", "Edit My Run", "Izohli Lug'at"]) {
            const image = document.querySelector('.photo-frame[aria-label^="' + title + '."] img');
            if (!image?.src) throw Error("Missing gallery preview for " + title);
            row.append(image.cloneNode(true));
          }
        } else if (name === "scholar") {
          h1.textContent = "Selected research";
          const row = add(frame, "section");
          papers.forEach((paper, i) => {
            const entry = add(row, "article");
            entry.append(document.querySelectorAll(".paper-art")[i].cloneNode(true));
            const text = add(entry, "div");
            add(text, "small", "arXiv · " + paper.id);
            add(text, "h2", paper.topic);
          });
        } else {
          h1.textContent = profile.name;
          add(frame, "p", document.querySelector(".sheet-title").textContent);
          const tag = add(frame, "strong", "Résumé");
          tag.prepend(document.querySelector(".docs-bar svg").cloneNode(true));
          frame.append(document.querySelector(".sheet").cloneNode(true));
        }
        document.body.replaceChildren(frame);
      },
      { name, profile, papers, featured },
    );
    await capture("preview-" + name + ".png");
  }
} finally {
  await browser.close();
}
