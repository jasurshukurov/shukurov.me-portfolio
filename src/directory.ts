export const profile = {
  name: "Jasur Shukurov",
  github: "https://github.com/jasurshukurov",
  linkedin: "https://www.linkedin.com/in/jasurshukurov/",
  email: "jasur@shukurov.me",
};

export const directory = {
  search: { label: "Search", path: "/", keywords: "home portfolio" },
  wiki: {
    label: "Fakipedia",
    path: "/about",
    keywords: "about me jasur shukurov biography wiki wikipedia profile article who is jasur",
  },
  mail: { label: "Mail", path: "/email", keywords: "email gmail inbox compose contact message hire" },
  projects: { label: "Projects", path: "/projects", keywords: "work apps projects archive all" },
  drive: { label: "Drive", path: "/drive", keywords: "folders files favorites stars starred" },
  images: { label: "Images", path: "/photos", keywords: "photos screenshots illustrations gallery" },
  maps: { label: "Maps", path: "/maps", keywords: "map explore cities geography travel quiz" },
  resume: {
    label: "Résumé",
    path: "/resume",
    keywords: "resume cv docs experience employment career jobs pdf print document",
  },
  scholar: {
    label: "Scholar",
    path: "/scholar",
    keywords:
      "papers research publications articles citation preprints arxiv patternrank huffman coding compression accessibility blind low vision",
  },
  stack: { label: "Tech stack", path: "/stack", keywords: "technologies languages skills code tools" },
  chat: { label: "Ask", path: "/chat", keywords: "notgemini gemini assistant chatbot questions chat" },
  lab: { label: "3D Lab", path: "/lab", keywords: "lab art sculpture knot interactive 3d threejs" },
  github: { label: "GitHub", path: profile.github, keywords: "github repositories source" },
  linkedin: { label: "LinkedIn", path: profile.linkedin, keywords: "linkedin professional network" },
};

export type AppName = keyof typeof directory;
export const appNames = Object.keys(directory) as AppName[];
export const appUrl = (name: AppName) => directory[name].path;
export function matchApps(text: string) {
  const words = text.trim().toLowerCase().split(/\s+/);
  if (text.trim().length < 2) return [];
  return appNames.filter((name) => {
    const app = directory[name];
    const tokens = (app.label.toLowerCase() + " " + app.keywords).split(" ");
    return words.every((word) => tokens.some((token) => token.startsWith(word)));
  });
}

export function findApp(text: string) {
  const exact = text.trim().toLowerCase();
  const names = matchApps(exact);
  return (
    names.find((name) =>
      [directory[name].label.toLowerCase(), name, appUrl(name).slice(1)].includes(exact),
    ) ?? (names.length === 1 ? names[0] : undefined)
  );
}

// Keep older bookmarks useful while directing new links to a single set of pages.
export const mailFolders = ["Inbox", "Starred", "Drafts", "Sent", "Archive", "Trash"] as const;
export type MailFolder = (typeof mailFolders)[number];
export const mailUrl = (folder: MailFolder) =>
  folder === "Inbox" ? "/email" : "/email/" + folder.toLowerCase();
export const mailAt = (path: string) =>
  mailFolders.find((folder) => mailUrl(folder) === path.replace(/\/$/, "")) ?? "Inbox";

const aliases: Record<string, AppName> = {
  "/all": "projects",
  "/works": "projects",
  "/experience": "resume",
  "/research": "scholar",
  "/papers": "scholar",
  "/writing": "wiki",
  "/social": "mail",
  "/wiki": "wiki",
  "/wikipedia": "wiki",
  "/gmail": "mail",
  "/images": "images",
};
export const appPaths = new Map<string, AppName>();
for (const app of appNames) {
  if (appUrl(app).startsWith("/")) appPaths.set(appUrl(app), app);
}
for (const folder of mailFolders) appPaths.set(mailUrl(folder), "mail");
for (const [path, app] of Object.entries(aliases)) appPaths.set(path, app);
