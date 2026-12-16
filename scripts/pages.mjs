// Produce per-route HTML for static origins that do not rewrite requests to "/".
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { appPaths, appUrl, directory, profile } from "../src/directory.ts";

const origin = "https://shukurov.me";
const descriptions = {
  search:
    "Search Jasur Shukurov’s software projects, play Football Quiz and explore a portfolio with its own inbox, encyclopedia and 3D lab.",
  projects:
    "Browse mobile apps, games and software experiments by Jasur Shukurov. Explore screenshots and source code for JARVIS, GMAT Prep, Edit My Run and Football Quiz.",
  wiki: "Read about the software behind Jasur Shukurov’s public projects in Fakipedia, a playful portfolio encyclopedia.",
  mail: "Read messages from fictional senders or draft an email to Jasur Shukurov in a demo inbox.",
  drive: "Browse projects by folder and save your favorites in this browser.",
  maps: "Can you identify five cities on a world map? Try the geography game with optional landmark clues.",
  resume: "A printable overview of Jasur Shukurov’s software projects and technical skills.",
  images: "App screenshots and illustrations from Jasur Shukurov’s software projects.",
  chat: "Ask a local portfolio guide about projects, skills or how to get in touch.",
  stack: "Explore the programming languages, frameworks and tools used in Jasur Shukurov’s software.",
  lab: "Spin a chrome knot in the browser and change its colors with this interactive Three.js experiment.",
};

const template = await readFile("build/index.html", "utf8");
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
  if (main) sitemap.push(canonical);
  if (!/^\/(?:[a-z]+(?:\/[a-z]+)?)?$/.test(path)) throw Error("Unexpected route " + path);
  const tags = [
    '<link rel="canonical" href="' + canonical + '" />',
    '<meta property="og:url" content="' + canonical + '" />',
    ...(!main ? ['<meta name="robots" content="noindex,follow" />'] : []),
  ];
  const html = template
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
