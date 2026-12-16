// Produce per-route HTML for static origins that do not rewrite requests to "/".
import { mkdir, readFile, unlink, writeFile } from "node:fs/promises";
import { appPaths, appUrl, directory, profile } from "../src/directory.ts";
import { roles } from "../src/data/experience.ts";
import { papers, paperUrl, scholarRecord } from "../src/data/research.ts";
import { PROJECTS } from "../src/data/projects.ts";

const origin = "https://shukurov.me";
const previewCards = {
  projects: ["projects", "Screens from JARVIS, GMAT Prep and Quiz, Edit My Run and Football Quiz."],
  images: ["photos", "App gallery with Poppi on a mountain, JARVIS, Edit My Run and the Uzbek dictionary."],
  scholar: ["scholar", "Two illustrated preprints on data compression and accessible technology."],
  resume: ["resume", "Jasur Shukurov, senior software engineer, and a preview of his one-page résumé."],
};
const descriptions = {
  search:
    "Search Jasur Shukurov’s software projects, play Football Quiz and explore a portfolio with its own inbox, encyclopedia and 3D lab.",
  projects:
    "Browse mobile apps, games and software experiments by Jasur Shukurov. Explore screenshots and source code for JARVIS, GMAT Prep, Edit My Run and Football Quiz.",
  wiki: "Read about the software behind Jasur Shukurov’s public projects in Fakipedia, a playful portfolio encyclopedia.",
  mail: "Read messages from fictional senders or draft an email to Jasur Shukurov in a demo inbox.",
  drive: "Browse projects by folder and save your favorites in this browser.",
  maps: "Can you identify five cities on a world map? Try the geography game with optional landmark clues.",
  resume:
    "Jasur Shukurov’s engineering experience, selected projects, research and skills in a printable résumé.",
  scholar:
    "Explore research on mobile accessibility and Android backup compression. Read the papers or copy a citation.",
  images:
    "Explore screenshots, offline demos and sample results from Jasur Shukurov’s apps, games and experiments.",
  chat: "Ask a local portfolio guide about projects, skills or how to get in touch.",
  stack: "Explore the programming languages, frameworks and tools used in Jasur Shukurov’s software.",
  lab: "Spin a chrome knot in the browser and change its colors with this interactive Three.js experiment.",
};

const template = await readFile("build/index.html", "utf8");
const bundles = JSON.parse(await readFile("build/bundles.json", "utf8"));
const modules = {
  drive: "src/Drive.tsx",
  mail: "src/Mail.tsx",
  wiki: "src/Wiki.tsx",
  maps: "src/Maps.tsx",
  images: "src/features/projects/Images.tsx",
  lab: "src/Stage.tsx",
  chat: "src/Extras.tsx",
  resume: "src/features/profile/Resume.tsx",
  scholar: "src/features/profile/Scholar.tsx",
};

// Let the browser fetch the selected app alongside React, leaving all other apps on demand.
function routeAssets(name) {
  const path = modules[name];
  if (!path) return [];
  const bundle = bundles[path];
  if (!bundle?.isDynamicEntry) throw Error("Missing page bundle for " + path);
  const js = [bundle.file, ...(bundle.imports ?? []).map((id) => bundles[id].file)].filter(
    (file) => !template.includes("/" + file),
  );
  return [
    ...js.map((file) => '<link rel="modulepreload" crossorigin href="/' + file + '">'),
    ...(bundle.css ?? []).map((file) => '<link rel="stylesheet" crossorigin href="/' + file + '">'),
  ];
}

const escapeHtml = (text) =>
  text.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");

// A readable, independent portfolio for browsers with scripting turned off.
function fallback(name) {
  const work =
    name === "resume"
      ? "<h2>Experience</h2>" +
        roles
          .map(
            (role) =>
              "<article><h3>" +
              escapeHtml(role.employer) +
              "</h3><strong>" +
              escapeHtml(role.title) +
              "</strong> · " +
              escapeHtml(role.dates) +
              "<p>" +
              escapeHtml(role.detail) +
              "</p></article>",
          )
          .join("")
      : "";
  const research =
    "<h2>Selected preprints</h2>" +
    papers
      .map(
        (paper) =>
          '<article id="' +
          paper.bibKey +
          '"><h3><a href="' +
          paperUrl(paper) +
          '">' +
          escapeHtml(paper.title) +
          "</a></h3><p>" +
          escapeHtml(paper.author) +
          " · arXiv:" +
          paper.id +
          "</p>" +
          (name === "scholar" ? "<p>" + escapeHtml(paper.description) + "</p>" : "") +
          "</article>",
      )
      .join("") +
    '<p><a href="' +
    escapeHtml(scholarRecord) +
    '">View citation on Google Scholar</a></p>';
  const all = ["projects", "drive", "images", "stack"].includes(name);
  const projects =
    "<h2>" +
    (all ? "Projects" : "Selected projects") +
    "</h2><ul>" +
    PROJECTS.filter((p) => all || p.featured)
      .map(
        (p) =>
          '<li><a href="' +
          profile.github +
          "/" +
          escapeHtml(p.repository) +
          '">' +
          escapeHtml(p.title) +
          "</a> · " +
          escapeHtml(p.summary) +
          (p.website ? ' <a href="' + escapeHtml(p.website) + '">Play online</a>' : "") +
          "</li>",
      )
      .join("") +
    "</ul>";
  return [
    '<noscript><main class="plain-portfolio">',
    "<h1>" + escapeHtml(profile.name) + "</h1><p>Senior software engineer</p>",
    '<p><a href="/resume.pdf">Download résumé (PDF)</a> · <a href="' +
      profile.linkedin +
      '">LinkedIn</a> · <a href="' +
      profile.github +
      '">GitHub</a> · <a href="mailto:' +
      profile.email +
      '">Email</a></p>',
    work,
    name === "scholar" ? research + projects : projects + research,
    '<p><a href="/projects">All projects</a> · <a href="/resume">Résumé</a> · <a href="/scholar">Research</a> · <a href="/credits.txt">Credits and license</a></p>',
    "<p>Enable JavaScript to search, play games and explore the interactive portfolio.</p>",
    "</main></noscript>",
  ].join("\n");
}
const sitemap = [];
const files = { "index.html": "/index.html" };
const entrypoints = [];
for (const [, asset, ext] of template.matchAll(/(?:src|href)="\/(static\/[^"]+\.(css|js))"/g)) {
  files["main." + ext] = "/" + asset;
  entrypoints.push(asset);
}

for (const [path, name] of appPaths) {
  const main = path === appUrl(name);
  const title = (name === "search" ? "Software portfolio" : directory[name].label) + " · " + profile.name;
  const canonical = origin + appUrl(name);
  const card = previewCards[name];
  if (main) sitemap.push(canonical);
  if (!/^\/(?:[a-z]+(?:\/[a-z]+)?)?$/.test(path)) throw Error("Unexpected route " + path);
  const tags = [
    ...routeAssets(name),
    '<link rel="canonical" href="' + canonical + '" />',
    '<meta property="og:url" content="' + canonical + '" />',
    ...(!main ? ['<meta name="robots" content="noindex,follow" />'] : []),
  ];
  const html = template
    .replace(
      "https://shukurov.me/preview.png",
      card ? origin + "/preview-" + card[0] + ".png" : origin + "/preview.png",
    )
    .replace(/(<meta property="og:image:alt" content=")[^"]+/, (full, prefix) =>
      card ? prefix + escapeHtml(card[1]) : full,
    )
    .replace(/<noscript>[\s\S]*?<\/noscript>/, () => fallback(name))
    .replace(/<title>.*?<\/title>/, "<title>" + title + "</title>")
    .replace(/(<meta property="og:title" content=")[^"]+/, "$1" + title)
    .replace(
      /(<meta (?:name="description"|property="og:description") content=")[^"]+/g,
      "$1" + descriptions[name],
    )
    .replace("</head>", "  " + tags.join("\n    ") + "\n  </head>");
  const dir = path === "/" ? "build" : "build/routes" + path;
  await mkdir(dir, { recursive: true });
  await writeFile(dir + "/index.html", html);
}
await writeFile(
  "build/sitemap.xml",
  [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...sitemap.map((link) => "  <url><loc>" + link + "</loc></url>"),
    "</urlset>",
    "",
  ].join("\n"),
);
await writeFile("build/asset-manifest.json", JSON.stringify({ files, entrypoints }, null, 2) + "\n");
await unlink("build/bundles.json");
