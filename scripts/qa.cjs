// npm run build && npm run qa. Set QA_LIVE=1 for production or QA_DIR for screenshots.
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { chromium, webkit } = require("playwright");
const axe = require("axe-core");

const origin = "https://shukurov.me";
const live = process.env.QA_LIVE === "1";
const output = process.env.QA_DIR;
const build = path.resolve(__dirname, "../build");
const csp =
  "default-src 'none'; base-uri 'none'; frame-ancestors 'none'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self'; connect-src 'self'; form-action 'none'; object-src 'none'; upgrade-insecure-requests";

async function localBuild(route) {
  const request = route.request();
  const url = new URL(request.url());
  if (url.origin !== origin) return route.abort();
  const entry = path.resolve(build, "routes" + url.pathname, "index.html");
  const file = request.isNavigationRequest()
    ? fs.existsSync(entry)
      ? entry
      : path.join(build, "index.html")
    : path.resolve(build, "." + decodeURIComponent(url.pathname));
  if (!file.startsWith(build + path.sep) || !fs.existsSync(file) || !fs.statSync(file).isFile()) {
    return route.fulfill({ status: 404, body: "Asset missing" });
  }
  return route.fulfill({ path: file, headers: { "Content-Security-Policy": csp } });
}

const problems = new Set();
async function exercise(engine, width, height, mobile) {
  const name = engine.name() + "-" + width;
  const browser = await engine.launch({ timeout: 90000 });
  try {
    const page = await browser.newPage({
      viewport: { width, height },
      colorScheme: "light",
      reducedMotion: "reduce",
      isMobile: mobile,
      hasTouch: mobile,
      serviceWorkers: "block",
    });
    page.setDefaultTimeout(30000);
    page.setDefaultNavigationTimeout(45000);
    if (!live) await page.route("**/*", localBuild);
    // Exercise sharing and printing without touching the system clipboard or print dialog.
    await page.addInitScript(() => {
      window.print = () => {
        window.printCalled = true;
      };
      Object.defineProperty(navigator, "clipboard", {
        value: {
          writeText: async (text) => {
            window.copiedURL = text;
          },
        },
      });
    });
    const issue = (message) => problems.add(name + " " + message);
    page.on("pageerror", (error) => issue(error.message));
    page.on("console", (message) => {
      if (message.type() === "error") issue(message.text());
    });
    page.on("response", (response) => {
      if (response.status() >= 400) issue(response.status() + " " + response.url());
    });

    const input = page.locator("#project-search input");
    const dialog = page.locator("dialog[open]");
    const cards = page.locator(".project-card");
    const url = () => new URL(page.url());
    const param = (key) => url().searchParams.get(key);
    const press = (key) => page.keyboard.press(key);
    const closed = () => dialog.waitFor({ state: "detached" });
    const featured = ["JARVIS", "GMAT Prep and Quiz", "Edit My Run", "Football Quiz"];
    const total = 12;

    async function route(pathname, selector) {
      await page.goto(origin + pathname);
      await page.locator(selector).first().waitFor();
      assert.equal(url().pathname, pathname);
    }
    async function check(label, action) {
      try {
        await action();
      } catch (error) {
        if (output)
          await page
            .screenshot({ path: path.join(output, name + "-" + label + "-error.png") })
            .catch(() => {});
        issue(label + " at " + page.url() + "\n" + error.stack);
      }
    }
    async function expectCount(selector, count) {
      await page.waitForFunction(
        ([css, n]) => document.querySelectorAll(css).length === n,
        [selector, count],
      );
    }
    async function theme(dark) {
      const toggle = page.locator(".theme-toggle");
      if ((await toggle.getAttribute("aria-pressed")) !== String(dark)) await toggle.click();
      await page.locator('html[data-theme="' + (dark ? "dark" : "light") + '"]').waitFor();
    }

    async function inspect(label) {
      await page.evaluate(() => document.fonts.ready.then(() => true));
      await page.waitForFunction(() =>
        Array.from(document.images).every((img) => {
          const box = img.getBoundingClientRect();
          return (
            !box.width || box.bottom <= 0 || box.top >= innerHeight || (img.complete && img.naturalWidth > 0)
          );
        }),
      );
      // complete can become true before the browser has decoded the visible WebP.
      await page.evaluate(async () => {
        await Promise.all(
          Array.from(document.images)
            .filter((img) => {
              const box = img.getBoundingClientRect();
              return box.width && box.bottom > 0 && box.top < innerHeight;
            })
            .map((img) => img.decode()),
        );
        await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
      });
      const overflow = await page.evaluate(() => {
        const surfaces = [document.documentElement, ...document.querySelectorAll("dialog[open]")];
        return Math.max(...surfaces.map((node) => node.scrollWidth - node.clientWidth));
      });
      if (overflow > 1) issue(label + " horizontal overflow by " + overflow + "px");
      if (output) await page.screenshot({ path: path.join(output, name + "-" + label + ".png") });
      // Evaluate in the browser's automation context without turning off the site's CSP.
      if (!(await page.evaluate(() => !!window.axe))) await page.evaluate(axe.source);
      const violations = await page.evaluate(async () => {
        const report = await window.axe.run({
          runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"] },
          resultTypes: ["violations"],
        });
        return report.violations.map((v) => [
          v.id,
          v.nodes.map((n) => n.target.join(" ")),
          v.nodes[0].failureSummary,
        ]);
      });
      for (const [id, targets, reason] of violations)
        issue(label + " " + id + " " + targets.join(", ") + "\n" + reason);
      console.log(name, label, "checked");
    }

    await check("home", async () => {
      await route("/", "#project-search input");
      await inspect("home");
      const titles = await cards.locator("h2").allTextContents();
      assert.deepEqual(titles.map((t) => t.trim()).sort(), [...featured].sort());
    });

    await check("search", async () => {
      await route("/", "#project-search input");
      await theme(true);
      await page.reload();
      await page.locator('html[data-theme="dark"] .theme-toggle[aria-pressed="true"]').waitFor();
      await inspect("home-dark");
      await theme(false);
      await press("/");
      await page.locator("#project-search input:focus").waitFor();
      await input.fill("recat maps");
      await press("ArrowDown");
      await page.locator('[role="option"][aria-selected="true"]').waitFor();
      await inspect("suggestions");
      await press("Enter");
      await dialog.waitFor();
      assert.equal(param("project"), "paris-travel-guide");
      await press("Escape");
      await closed();
      assert.equal(param("project"), null);
      await input.fill("Python");
      await input.press("Enter");
      await page.locator(".results .project-card").first().waitFor();
      assert.equal(param("q"), "Python");
      await expectCount(".project-card", 2);
      await page.goBack();
      await page.locator(".home").waitFor();
      assert.equal(await input.inputValue(), "Python");
      await page.goForward();
      await page.locator(".results .clear").click();
      await expectCount(".project-card", total);
    });

    await check("projects", async () => {
      await route("/projects", ".project-card");
      await theme(false);
      assert.equal(await cards.count(), total);
      await inspect("projects");

      const filters = page.locator(".filters button");
      const titles = () => cards.locator("h2").allTextContents();
      const all = await titles();
      const filtered = [];
      const counts = { web: 1, mobile: 4, ai: 3, tools: 2, games: 2 };
      for (const [i, slug] of Object.keys(counts).entries()) {
        const chip = filters.nth(i + 1);
        await chip.click();
        await page.waitForURL((u) => u.searchParams.get("category") === slug);
        await expectCount(".project-card", counts[slug]);
        assert.equal(await chip.getAttribute("aria-pressed"), "true");
        const items = await titles();
        filtered.push(...items);
      }
      assert.deepEqual(filtered.sort(), all.sort(), "Categories must cover all projects exactly once");
      await input.fill("no-such-project");
      await page.locator(".empty").waitFor();
      await inspect("empty");
      await page.locator(".empty button").click();
      assert.equal(url().search, "");
      await cards.first().locator("button[aria-haspopup=dialog]").first().click();
      await dialog.waitFor();
      const first = param("project");
      assert.ok(first);
      await press("ArrowRight");
      await page.waitForURL((u) => u.searchParams.has("project") && u.searchParams.get("project") !== first);
      await press("ArrowLeft");
      await page.waitForURL((u) => u.searchParams.get("project") === first);
      await inspect("details");
      await dialog.locator(".project-controls button").first().click();
      const shared = await page.evaluate(() => window.copiedURL);
      assert.equal(shared, origin + "/projects?project=" + first);
      await dialog.locator(".project-close").click();
      await closed();
      await page.goto(shared);
      await dialog.waitFor();
      await dialog.locator(".project-stack button").first().click();
      await closed();
      assert.ok(param("q"));
      await cards.first().waitFor();
      await theme(true);
      await inspect("projects-dark");
    });

    await check("gallery", async () => {
      await route("/projects", ".project-card");
      await theme(false);
      const repos = ["jarvis-assistant-omi", "GMAT-free-prep-app", "edit-my-run-strava", "FootballQuiz"];
      for (let i = 0; i < repos.length; i++) {
        const card = cards.nth(i);
        if (i === 3)
          assert.equal(await card.locator(".play-now").getAttribute("href"), "https://footballtrivia.app/");
        await card.locator("button").click();
        await dialog.waitFor();
        const source = dialog.locator('a[href^="https://github.com/"]');
        assert.equal(await source.getAttribute("href"), "https://github.com/jasurshukurov/" + repos[i]);
        const count = [3, 3, 4, 3][i];
        if (i === 3) {
          assert.equal(param("project"), "football-quiz");
          assert.equal(await dialog.locator(".play").getAttribute("href"), "https://footballtrivia.app/");
          await inspect("football");
        }
        const view = dialog.locator(".view-screens");
        await view.click();
        const image = dialog.locator(".screen-view img");
        const seen = new Set();
        for (let n = 0; n < count; n++) {
          await dialog
            .locator(".screen-view figcaption")
            .filter({ hasText: n + 1 + " / " + count })
            .waitFor();
          await image.evaluate(async (img) => {
            await img.decode();
          });
          assert.ok(
            await image.evaluate((img) => img.naturalWidth > 400 && img.naturalHeight > img.naturalWidth),
          );
          seen.add(await image.getAttribute("src"));
          if (i === 3 && n === 1) await inspect("lineup");
          if (n === 0) await press("ArrowRight");
          else await dialog.locator(".screen-next").click();
        }
        assert.equal(seen.size, count);
        assert.equal(await image.getAttribute("src"), [...seen][0]);
        await press("Escape");
        await view.waitFor();
        await press("Escape");
        await closed();
      }
    });

    await check("drive", async () => {
      await route("/", ".launcher button");
      await theme(false);
      await page.locator(".launcher button").click();
      await page.locator(".app-list").waitFor();
      const links = await page
        .locator(".app-list a")
        .evaluateAll((nodes) => nodes.map((a) => a.getAttribute("href")));
      for (const dest of [
        "/drive",
        "/about",
        "/email",
        "/photos",
        "/maps",
        "/stack",
        "/lab",
        "/chat",
        "/resume",
      ]) {
        assert.ok(links.includes(dest), "Missing launcher link " + dest);
      }
      await inspect("apps");
      await page.locator('.app-list a[href="/drive"]').click();
      await page.waitForURL(origin + "/drive");
      await expectCount(".drive-open", total);
      const selected = await page.locator(".drive-open").first().textContent();
      await page.locator(".drive-star").first().click();
      await page.locator('.drive-star[aria-pressed="true"]').waitFor();
      await page.reload();
      await page.locator(".drive-nav button").last().click();
      await expectCount(".drive-open", 1);
      assert.equal(await page.locator(".drive-open").textContent(), selected);
      await inspect("stars");
      await page.locator(".drive-open").click();
      await dialog.waitFor();
      await dialog.locator(".project-close").click();
      await closed();
      assert.equal(page.url(), origin + "/drive");
      await page.locator(".drive-nav button").first().click();
      const drive = page.locator(".drive-search input");
      await drive.fill("python");
      await expectCount(".drive-open", 2);
      await drive.press("ArrowDown");
      await page.locator(".drive-open:focus").waitFor();
      await press("ArrowRight");
      await page.locator(".drive-star:focus").waitFor();
      await drive.fill("");
      await expectCount(".drive-open", total);
      await drive.press("Tab");
      await inspect("drive");
    });

    await check("photos", async () => {
      await route("/photos", ".image-grid");
      await inspect("images");
    });

    await check("stack", async () => {
      await route("/stack", ".stack-find input");
      await page.locator(".stack-find input").fill("JavaScript");
      await expectCount(".stack-item", 1);
      await page.locator(".stack-item summary").click();
      await expectCount(".stack-item button", 1);
      assert.match(await page.locator(".stack-item button").innerText(), /Poppi/);
      await inspect("stack");
      await page.locator(".stack-item button").click();
      await dialog.waitFor();
      assert.equal(param("project"), "poppi-over-the-edge");
      await press("Escape");
      await closed();
      assert.equal(url().pathname, "/stack");
    });

    await check("lab", async () => {
      await route("/lab", ".controls input");
      await page.locator(".controls input").fill("180");
      await page.waitForFunction(() => {
        const stage = document.querySelector(".stage");
        const fallback = stage?.querySelector("img");
        return (
          stage?.style.filter.includes("180deg") &&
          (stage.querySelector("canvas[data-ready]") || (fallback?.complete && fallback.naturalWidth > 0))
        );
      });
      await inspect("lab");
      if (await page.locator("canvas[data-ready]").count()) {
        for (const shape of ["Weave", "Coil", "Trefoil"]) {
          const option = page.getByRole("button", { name: shape });
          await option.click();
          assert.equal(await option.getAttribute("aria-pressed"), "true");
        }
        await page.locator('[aria-label="Rotate left"]').click();
        await page.locator('[aria-label="Rotate right"]').click();
      }
    });

    await check("about", async () => {
      await route("/about", ".wiki-copy");
      await theme(false);
      await inspect("about");
      const article = page.locator(".wiki-copy");
      const size = () => article.evaluate((node) => parseFloat(getComputedStyle(node).fontSize));
      const normal = await size();
      await page.getByRole("button", { name: "Large text" }).click();
      await page.locator('.wiki-copy[data-size="Large"]').waitFor();
      assert.ok((await size()) > normal);
      const find = page.locator(".wiki-tools input");
      await find.fill("vision");
      await page.locator("mark[data-match='1']").waitFor();
      await find.press("Enter");
      await page.locator("mark.current[data-match='0']").waitFor();
      await find.press("Enter");
      await page.locator("mark.current[data-match='1']").waitFor();
      await find.press("Shift+Enter");
      await page.locator("mark.current[data-match='0']").waitFor();
      await inspect("article-search");
      assert.notEqual(await page.locator(".wiki-toc [aria-current]").getAttribute("href"), "#references");
      await find.fill(".*[");
      await page.locator('.wiki-tools button[type="submit"]:disabled').waitFor();
      await find.press("Escape");
      assert.equal(await find.inputValue(), "");
      await expectCount(".wiki-copy mark", 0);
      await page.getByRole("button", { name: "Small text" }).click();
      assert.ok((await size()) < normal);
    });

    await check("email", async () => {
      await route("/email", ".mail-open");
      await theme(true);
      await inspect("inbox-dark");
      await theme(false);
      await inspect("inbox");
      const folder = async (name) => {
        await page.locator(".mail-nav button").filter({ hasText: name }).click();
        await page.locator(".mail-heading h2").filter({ hasText: name }).waitFor();
      };
      await page.locator(".mail-search input").fill("museum");
      await expectCount(".mail-open", 1);
      const id = await page.locator(".mail-open").getAttribute("id");
      const message = page.locator("#" + id);
      await page.locator(".mail-star").click();
      await folder("Starred");
      assert.equal(url().pathname, "/email/starred");
      await page.reload();
      await page.locator(".mail-heading h2").filter({ hasText: "Starred" }).waitFor();
      await message.click();
      await page.locator(".mail-detail").waitFor();
      await inspect("message");
      await page.locator(".mail-archive").click();
      await folder("Archive");
      await message.click();
      await page.locator(".mail-trash").click();
      await folder("Trash");
      await message.click();
      await page.locator(".mail-restore").click();
      await folder("Inbox");
      await message.waitFor();
      assert.equal(
        await page
          .locator(".mail-row")
          .filter({ has: message })
          .locator(".mail-star")
          .getAttribute("aria-pressed"),
        "true",
      );

      // Never click a mailto link. Validate the encoded draft, then reopen its local copy.
      const subject = "Portfolio demo & review";
      const body = "Local test draft.\nOne + two = three.";
      const editor = page.locator(".mail-editor[open]");
      await page.locator(".mail-compose").click();
      await editor.locator("input").fill(subject);
      await editor.locator("textarea").fill(body);
      const link = new URL(await editor.locator('a[href^="mailto:"]').getAttribute("href"));
      assert.equal(link.pathname, "jasur@shukurov.me");
      assert.equal(link.searchParams.get("subject"), subject);
      assert.equal(link.searchParams.get("body"), body);
      await editor.locator(".mail-copy").click();
      assert.equal(await page.evaluate(() => window.copiedURL), subject + "\n\n" + body);
      await inspect("draft");
      await editor.locator(".mail-save").click();
      await closed();
      await page.reload();
      await folder("Drafts");
      await page.locator(".mail-open").filter({ hasText: subject }).click();
      assert.equal(await editor.locator("textarea").inputValue(), body);
      await editor.locator(".mail-discard").click();
      await page.locator(".mail-empty").waitFor();
      await page.locator(".undo-discard").click();
      assert.equal(await editor.locator("textarea").inputValue(), body);
      await editor.locator(".mail-discard").click();
      await closed();
    });

    await check("maps", async () => {
      await route("/maps", ".choices button");
      await inspect("maps");
      await page.locator(".atlas button").click();
      await page.locator('.atlas button[aria-label="Show world map"]').waitFor();
      await page.locator(".clue").click();
      await page.locator(".map-clue").waitFor();
      let score = 0;
      for (let round = 1; round <= 5; round++) {
        await page
          .locator(".quiz-score")
          .filter({ hasText: "Round " + round + " of 5" })
          .waitFor();
        await expectCount(".choices button:enabled", 4);
        const choice = page.locator(".choices button").first();
        await choice.click();
        await expectCount(".choices button:disabled", 4);
        await expectCount(".choices .correct", 1);
        if (await choice.evaluate((node) => node.classList.contains("correct"))) score++;
        assert.equal(await page.locator(".quiz-score strong").innerText(), score + " correct");
        await page.locator(".next-round").click();
      }
      await expectCount(".quiz ol li", 5);
      assert.match(await page.locator(".quiz h2").innerText(), new RegExp(score + " out of 5"));
      await inspect("maps-results");
      await page.locator(".next-round").click();
      await expectCount(".choices button:enabled", 4);
      assert.equal(await page.locator(".quiz-score strong").innerText(), "0 correct");
    });

    await check("chat", async () => {
      await route("/chat", ".ask-intro button");
      await page.locator(".ask-intro button").first().click();
      await page.locator('.turns a[href="/about"]').waitFor();
      const ask = page.locator(".ask-form input");
      await ask.fill("Python");
      await ask.press("Enter");
      await expectCount('.turns a[href^="/projects?project="]', 2);
      assert.equal(await ask.inputValue(), "");
      await inspect("chat");
      await page.locator(".ask-head button").click();
      await page.locator(".ask-intro").waitFor();
      await expectCount(".turns .question", 0);
    });

    await check("resume", async () => {
      await route("/resume", ".docs .sheet");
      await page.locator(".docs-bar button").click();
      assert.ok(await page.evaluate(() => window.printCalled));
      await inspect("resume");
      const project = page.locator('.sheet h3 a[href^="/projects?project="]').first();
      const expected = await project.getAttribute("href");
      await project.click();
      await dialog.waitFor();
      assert.equal(page.url(), origin + expected);
    });

    await check("shortcuts", async () => {
      await route("/", ".lucky");
      await input.fill("goooal");
      await input.press("Enter");
      await page.locator('.goal a[href="/projects?project=football-quiz"]').waitFor();
      await expectCount(".confetti i", 0);
      await page.locator(".goal button").click();
      for (const key of [
        "ArrowUp",
        "ArrowUp",
        "ArrowDown",
        "ArrowDown",
        "ArrowLeft",
        "ArrowRight",
        "ArrowLeft",
        "ArrowRight",
        "b",
        "a",
      ]) {
        await press(key);
      }
      await page.locator(".goal").waitFor();
      await press("Escape");
      await expectCount(".goal", 0);
      await input.fill("wikipedia");
      await input.press("Enter");
      await page.locator(".wiki-copy").waitFor();
      assert.equal(url().pathname, "/about");
    });

    await check("lucky", async () => {
      // These clicks update same-document history. Wait for the dialog itself.
      await route("/", ".lucky");
      await page.locator(".lucky").click({ noWaitAfter: true });
      await dialog.waitFor();
      const lucky = param("project");
      assert.ok(lucky);
      await dialog.locator(".project-close").click();
      await closed();
      await page.locator(".lucky").click({ noWaitAfter: true });
      await dialog.waitFor();
      assert.ok(param("project"));
      assert.notEqual(param("project"), lucky);
      if (mobile) {
        await press("Escape");
        await closed();
        await page.setViewportSize({ width: 320, height: 568 });
        await inspect("narrow");
      }
    });
  } finally {
    await browser.close();
  }
}

(async () => {
  if (output) fs.mkdirSync(output, { recursive: true });
  if (!live) fs.accessSync(path.join(build, "index.html"));
  console.log("Testing", live ? origin : build);
  await exercise(chromium, 1366, 900, false);
  await exercise(webkit, 390, 844, true);
  if (problems.size) throw new Error([...problems].join("\n"));
  console.log("Chromium desktop and WebKit mobile checks passed.");
})().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
