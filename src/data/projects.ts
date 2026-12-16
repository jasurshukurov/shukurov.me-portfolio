/* ─────────────────────────────────────────────────────────────────────────────
 *  projects.ts — Projects registry
 * ───────────────────────────────────────────────────────────────────────────── */

export type ProjectCategory = "web" | "mobile" | "ai" | "tools" | "games";

export interface ProjectCategoryConfig {
  slug: ProjectCategory;
  label: string;
  icon: string;
}

export interface ProjectItem {
  id: string;
  repository: string;
  website?: string;
  title: string;
  summary: string;
  description: string;
  techStack: string[];
  category: ProjectCategory;
  featured?: boolean;
}

export const PROJECT_CATEGORIES: ProjectCategoryConfig[] = [
  { slug: "web", label: "Web", icon: "globe" },
  { slug: "mobile", label: "Mobile", icon: "mobile" },
  { slug: "ai", label: "AI / ML", icon: "brain" },
  { slug: "tools", label: "Tools", icon: "wrench" },
  { slug: "games", label: "Games", icon: "gamepad" },
];

export const PROJECTS: ProjectItem[] = [
  {
    id: "jarvis",
    repository: "jarvis-assistant-omi",
    title: "JARVIS",
    summary: "Turn a spoken thought into a note, task or shopping list on iPhone.",
    description:
      "Tap to talk, type a request or pair an Omi pendant for hands-free capture. JARVIS handles everyday commands locally. You can review a draft before passing it to another app.",
    techStack: ["Swift", "SwiftUI", "Core Bluetooth"],
    category: "tools",
    featured: true,
  },
  {
    id: "gmat-prep",
    repository: "GMAT-free-prep-app",
    title: "GMAT Prep and Quiz",
    summary: "Study offline with short lessons, timed practice and 3,130 questions.",
    description:
      "Pick a Quantitative, Verbal or Data Insights topic for a quick drill, then try a timed exam. Lessons and practice history stay on the device so you can keep studying on the commute.",
    techStack: ["TypeScript", "React", "IndexedDB", "Dexie"],
    category: "mobile",
    featured: true,
  },
  {
    id: "edit-my-run",
    repository: "edit-my-run-strava",
    title: "Edit My Run",
    summary: "Repair GPS jumps and correct the distance of a recorded run.",
    description:
      "Also called Pacefolio, this iPhone app lets runners inspect a track, fix a wayward GPS point and export a corrected FIT, GPX or TCX file. The original workout stays intact.",
    techStack: ["Swift", "SwiftUI", "MapKit", "HealthKit", "SQLite"],
    category: "mobile",
    featured: true,
  },
  {
    id: "football-quiz",
    repository: "FootballQuiz",
    website: "https://footballtrivia.app/",
    title: "Football Quiz",
    summary: "Guess a starting eleven, trace a player’s career or solve a daily football puzzle.",
    description:
      "Play Football Trivia in your browser. Rebuild a team from clues in Missing XI, connect players by what they have in common, or follow a trail of transfers to name the player.",
    techStack: ["React Native", "Expo", "TypeScript", "Zustand"],
    category: "games",
    featured: true,
  },
  {
    id: "paris-travel-guide",
    repository: "paris-travel-guide-app",
    title: "Paris Travel Guide",
    summary: "Plan a day in Paris with an interactive map and an offline guide.",
    description:
      "Map out stops on a Leaflet map, turn them into a daily itinerary and track spending along the way. Weather forecasts help you pick a day for outdoor plans, and the guide works offline between Wi-Fi stops.",
    techStack: ["React", "Vite", "Tailwind CSS", "Leaflet"],
    category: "web",
  },
  {
    id: "reddit-stock-bot",
    repository: "reddit-stock-analysis-bot",
    title: "Reddit Stock Analysis Bot",
    summary: "A daily email tracking the mood of stock discussions on Reddit.",
    description:
      "A Python pipeline collects Reddit discussions about stocks. Gemini analyzes the sentiment in those posts, and the bot emails a daily digest of trading signals. The pipeline runs on AWS Lambda and uses DynamoDB for storage.",
    techStack: ["Python", "AWS Lambda", "DynamoDB", "Gemini API"],
    category: "tools",
  },
  {
    id: "gen-ai-avatars",
    repository: "Gen-AI-Avatars",
    title: "Gen AI Avatars",
    summary: "Turn a photo, a minute of speech and a script into a talking avatar.",
    description:
      "Azure generates speech from a script and supplies the timing of each mouth shape, called a viseme. The app uses those cues to match the avatar’s lips to the audio, then renders the video with OpenCV and MoviePy.",
    techStack: ["Python", "Azure TTS", "OpenCV", "MoviePy"],
    category: "ai",
  },
  {
    id: "car-recognition",
    repository: "CarRecognition",
    title: "Car Recognition",
    summary: "Identify a car’s make, model and year from a single photo.",
    description:
      "This Android app uses deep learning to recognize a vehicle from a photo. Alongside the make, model and year, it identifies the color and reads the characters on the license plate.",
    techStack: ["Java", "Android", "Machine Learning"],
    category: "ai",
  },
  {
    id: "safe-travels",
    repository: "SafeTravels",
    title: "Safe Travels",
    summary: "An Android driving companion that watches for signs of drowsiness.",
    description:
      "The app tracks eye movement in real time with OpenCV and alerts the driver when it detects signs of drowsiness. It also includes emergency calling and a blood alcohol concentration calculator.",
    techStack: ["Java", "Android", "ML", "OpenCV"],
    category: "mobile",
  },
  {
    id: "posture-detection",
    repository: "PostureDetection",
    title: "Posture Detection",
    summary: "A browser app that uses your webcam to spot slouching.",
    description:
      "The browser takes a stream of webcam frames and uses TensorFlow.js to track posture as you move. When the app detects slouching, it gives you a reminder to sit up.",
    techStack: ["React", "TensorFlow.js", "Webcam API"],
    category: "ai",
  },
  {
    id: "izohli-lugat",
    repository: "izohli_lugat",
    title: "Izohli Lug'at",
    summary: "Look up Uzbek words and definitions on Android, even offline.",
    description:
      "This explanatory dictionary pairs Uzbek words with definitions and explanations. An SQLite database on the device lets readers search the dictionary without a network connection.",
    techStack: ["Java", "Android", "SQLite"],
    category: "mobile",
  },
  {
    id: "poppi-over-the-edge",
    repository: "Poppi-Over-the-Edge",
    title: "Poppi Over the Edge",
    summary: "A game for iOS, Android and the web built with React Native.",
    description:
      "Poppi Over the Edge uses React Native and Expo to bring the game to phones and browsers. The same JavaScript codebase can target iOS, Android and the web.",
    techStack: ["React Native", "Expo", "JavaScript"],
    category: "games",
  },
];

export function getProjectsByCategory(cat: ProjectCategory): ProjectItem[] {
  return PROJECTS.filter((p) => p.category === cat);
}

export function getFeaturedProjects(): ProjectItem[] {
  return PROJECTS.filter((p) => p.featured);
}
