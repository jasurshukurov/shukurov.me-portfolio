import { resolve, sep } from "node:path";
import { existsSync } from "node:fs";
export const origin = "https://shukurov.me";
const build = resolve("build");

// Give links their public URLs, but read every byte from this build, offline.
export async function previewPage(browser, options = {}) {
  const page = await browser.newPage({
    colorScheme: "light",
    reducedMotion: "reduce",
    serviceWorkers: "block",
    ...options,
  });
  page.setDefaultTimeout(45000);
  await page.route("**/*", (route) => {
    const url = new URL(route.request().url());
    if (url.origin !== origin) return route.abort();
    const path = route.request().isNavigationRequest()
      ? resolve(build, url.pathname === "/" ? "index.html" : "routes" + url.pathname + "/index.html")
      : resolve(build, "." + url.pathname);
    return path.startsWith(build + sep) && existsSync(path) ? route.fulfill({ path }) : route.abort();
  });
  return page;
}
