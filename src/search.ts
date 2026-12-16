import { PROJECTS, PROJECT_CATEGORIES, ProjectItem, getFeaturedProjects } from "./data/projects";

// Search vocabulary that isn't already in the public titles, descriptions or tags.
const keywords: Record<string, string> = {
  jarvis: "assistant jarvis iphone ios mobile app bluetooth handsfree reminders omi audio voice notes lists",
  "gmat-prep": "gmat prep free quiz study tests drills exam questions commute course ios education app",
  "edit-my-run": "edit run strava fitness gps running route pacefolio pace track workout ios app",
  "football-quiz":
    "footballquiz soccer sport sports trivia connections squads transfers missing 11 xi lineups lineup career daily game games mobile app",
  "paris-travel-guide": "vacation tourism france planner journey mapping maps trip budget app",
  "reddit-stock-bot": "market finance financial investing investments automation serverless ai google",
  "gen-ai-avatars": "genai generative animation lipsync lip sync synthesis text voice videos",
  "car-recognition": "automobile computer vision mobile camera detection",
  "safe-travels": "fatigue sleep drowsy computer vision camera machine learning safety bac",
  "posture-detection": "health ergonomics computer vision camera pose tfjs web",
  "izohli-lugat": "language glossary ozbek uzbekistan vocabulary app",
  "poppi-over-the-edge": "gaming reactnative mobile app",
};

function words(text: string): string[] {
  return (
    text
      .toLowerCase()
      .normalize("NFKD")
      .replace(/[\u0300-\u036f'‘’ʻʼ`]/g, "")
      .match(/[a-z0-9]+/g) ?? []
  );
}

const index = PROJECTS.map((project) => {
  const title = words(project.title);
  const category = PROJECT_CATEGORIES.find((c) => c.slug === project.category);
  const tags = [...project.techStack, category?.label ?? project.category];
  if (project.category === "ai") tags.push("artificial intelligence", "machine learning");
  if (tags.includes("JavaScript") || tags.includes("React")) tags.push("js");
  return {
    project,
    title,
    tags: words(tags.join(" ")),
    details: words(project.summary + " " + project.description),
    synonyms: words(keywords[project.id] ?? ""),
  };
});

// One missing, extra, swapped or mistyped character. Short queries should
// stay literal, so e.g. "AI" won't match "API".
function isTypo(term: string, word: string): boolean {
  if (term.length < 4 || word.length < 4 || Math.abs(term.length - word.length) > 1) return false;
  let i = 0;
  while (i < term.length && term[i] === word[i]) i++;
  if (term.length < word.length) return term.slice(i) === word.slice(i + 1);
  if (term.length > word.length) return term.slice(i + 1) === word.slice(i);
  return (
    term.slice(i + 1) === word.slice(i + 1) ||
    (term[i] === word[i + 1] && term[i + 1] === word[i] && term.slice(i + 2) === word.slice(i + 2))
  );
}

function score(term: string, item: (typeof index)[number]): number {
  if (item.title.includes(term)) return 10;
  if (item.tags.includes(term)) return 8;
  if (item.title.some((word) => word.startsWith(term))) return 6;
  if (item.details.includes(term)) return 5;
  if (item.synonyms.includes(term)) return 4;
  // Java and JavaScript are distinct technologies.
  if (term === "java") return 0;
  if (item.tags.some((word) => word.startsWith(term))) return 4;
  if (term.length > 2 && item.details.some((word) => word.startsWith(term))) return 2;
  if (term.length > 2 && item.synonyms.some((word) => word.startsWith(term))) return 1;
  return 0;
}

const filler = new Set([
  "project",
  "projects",
  "portfolio",
  "show",
  "find",
  "all",
  "me",
  "with",
  "using",
  "built",
  "and",
  "the",
  "in",
  "for",
  "a",
  "an",
]);

export function searchProjects(query: string, category: string): ProjectItem[] {
  const candidates = index.filter(({ project }) => category === "all" || project.category === category);
  const tokens = words(query);
  if (query.trim() && !tokens.length) return [];
  const terms = new Set(
    tokens.filter((word) => !filler.has(word)).map((word) => (word === "apps" ? "app" : word)),
  );
  const ranks = candidates.map(() => 0);

  for (const term of terms) {
    const scores = candidates.map((item) => score(term, item));
    // Try a correction only when the literal term has no hits.
    if (!scores.some(Boolean)) {
      candidates.forEach(({ title, tags, details }, i) => {
        if ([...title, ...tags, ...details].some((word) => isTypo(term, word))) scores[i] = 1;
      });
    }
    if (!scores.some(Boolean)) return [];
    // A project must match every meaningful term, regardless of word order.
    scores.forEach((points, i) => {
      ranks[i] = points ? ranks[i] + points : -Infinity;
    });
  }

  return candidates
    .map(({ project }, i) => ({ project, rank: ranks[i] }))
    .filter(({ rank }) => rank >= 0)
    .sort((a, b) => b.rank - a.rank)
    .map(({ project }) => project);
}

export function suggestProjects(query: string): ProjectItem[] {
  return (query.trim() ? searchProjects(query, "all") : getFeaturedProjects()).slice(0, 4);
}
