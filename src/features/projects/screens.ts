// Import URLs only. The full images are fetched when someone views a frame.
const media = import.meta.glob<string>(["../../images/*.webp", "../../images/preview/*.webp"], {
  eager: true,
  query: "?url&no-inline",
  import: "default",
});

export interface Screen {
  src: string;
  preview: string;
  width: number;
  height: number;
  caption: string;
  source?: string;
}

function frame(name: string, width: number, height: number, caption: string, source?: string): Screen {
  return {
    src: media["../../images/" + name + ".webp"],
    preview: media["../../images/preview/" + name + ".webp"],
    width,
    height,
    caption,
    source,
  };
}

export const screens: Record<string, Screen[]> = {
  jarvis: [
    frame("jarvis-home", 720, 1566, "Tap to talk or type a request"),
    frame("jarvis-notes", 720, 1566, "A simulated Omi voice request"),
    frame("jarvis-actions", 720, 1566, "Task and grocery suggestions from a sample note"),
  ],
  "gmat-prep": [
    frame("gmat-home", 720, 1559, "Daily study plan"),
    frame("gmat-lesson", 720, 1559, "A lesson on percentages"),
    frame("gmat-exam", 720, 1559, "Timed exam practice"),
  ],
  "edit-my-run": [
    frame("run-recording", 720, 1566, "Workout details and recorded route"),
    frame("run-repair", 720, 1566, "Repairing a GPS track"),
    frame("run-distance", 720, 1566, "Correcting the workout distance"),
    frame("run-export", 720, 1566, "Validating the edited FIT file"),
  ],
  "football-quiz": [
    frame("football-home", 720, 1559, "Today’s football challenges"),
    frame("football-pitch", 720, 1559, "Missing XI lineup puzzle"),
    frame("football-connections", 720, 1559, "Find the connections between players"),
  ],
  "paris-travel-guide": [
    frame(
      "paris-itinerary",
      1560,
      1684,
      "A day in Paris, with metro stops and admission prices",
      "Demo itinerary",
    ),
    frame(
      "paris-weather",
      1560,
      996,
      "An example weather forecast alongside the activity list",
      "Sample forecast",
    ),
    frame("paris-budget", 1560, 956, "Planned costs and remaining budget", "Demo itinerary"),
    frame("paris-phone", 780, 1611, "The compact activity checklist on mobile", "Demo itinerary"),
  ],
  "reddit-stock-bot": [
    frame("stock-sentiment", 1560, 994, "Sentiment scores for four fictional symbols", "Sample output"),
    frame(
      "stock-python",
      1560,
      994,
      "How the Python pipeline groups 12 mentions of a fictional symbol",
      "Sample output",
    ),
  ],
  "gen-ai-avatars": [
    frame(
      "avatar-timeline",
      1560,
      994,
      "An illustrated timeline of speech cues and mouth shapes",
      "Output visualization",
    ),
    frame("avatar-python", 1560, 1003, "The renderer’s frame counts for 14 speech cues", "Sample output"),
  ],
  "car-recognition": [
    frame("car-input", 780, 1387, "Take a new photo or choose one from the gallery", "Archive"),
    frame(
      "car-demo",
      780,
      1621,
      "The Android results layout with a sample car and blank plate",
      "Offline UI preview",
    ),
  ],
  "safe-travels": [
    frame("safe-explore", 780, 1621, "Explore the driving tools and article library", "Offline UI preview"),
    frame(
      "safe-calculator",
      780,
      1621,
      "The original calculator layout with empty fields",
      "Offline UI preview",
    ),
  ],
  "posture-detection": [
    frame(
      "posture-wave",
      1232,
      1082,
      "PoseNet marks facial features and a raised arm on an illustrated feed",
      "Illustrated demo",
    ),
    frame(
      "posture-upright",
      1232,
      1082,
      "Calibrating the reference pose on a simulated camera feed",
      "Illustrated demo",
    ),
  ],
  "izohli-lugat": [
    frame("izohli-definition", 450, 800, "Three meanings of the Uzbek word “adabiyot”", "Archive"),
    frame("izohli-search", 450, 800, "Searching the dictionary for “archa”", "Archive"),
    frame("izohli-browse", 450, 800, "Browsing entries in alphabetical order", "Archive"),
    frame("izohli-type-size", 450, 800, "Adjusting the size of the dictionary text", "Archive"),
  ],
  "poppi-over-the-edge": [
    frame("poppi-play", 1560, 872, "An early mountain lookout in the original game", "Archive"),
    frame("poppi-menu", 1560, 871, "Start a game or choose a level", "Offline game demo"),
    frame("poppi-castle", 1560, 871, "Level one begins on the castle wall", "Offline game demo"),
    frame("poppi-look", 1560, 871, "Three blue macaws through Poppi’s binoculars", "Offline game demo"),
  ],
};

export function screenNumber(id: string, value: string | null) {
  const number = Number(value);
  return Number.isInteger(number) && number > 0 && number <= screens[id]?.length ? number - 1 : null;
}
