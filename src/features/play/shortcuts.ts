export const tricks = [
  {
    key: "flight",
    label: "paper plane",
    hint: "Fly the daily mail route",
    match: /^(paper route|paper plane|fly|airmail|flight|doodle)$/,
  },
  {
    key: "1998",
    label: "1998",
    hint: "Visit the old web",
    match: /^(1998|retro|time machine|shukurov in 1998|old web)$/,
  },
  { key: "gravity", label: "gravity", hint: "Bounce the letters", match: /^(zero gravity|gravity|bounce)$/ },
  { key: "goal", label: "goooal", hint: "Celebrate a goal", match: /^(go+al!*|konami code)$/ },
  {
    key: "roll",
    label: "do a barrel roll",
    hint: "Spin the homepage",
    match: /^(do a )?barrel roll$|^z or r twice$/,
  },
  { key: "tilt", label: "askew", hint: "Tilt the search box", match: /^(askew|tilt)$/ },
  {
    key: "blink",
    label: "blink html",
    hint: "Revive an old HTML tag",
    match: /^(blink html|blink tag|<blink>)$/,
  },
] as const;
export type Trick = (typeof tricks)[number]["key"];
export const matchTrick = (input: string) =>
  tricks.find((trick) => trick.match.test(input.trim().toLowerCase()))?.key;
export type MotionTrick = Exclude<Trick, "goal" | "flight" | "1998">;

export function tryTrick(egg: MotionTrick) {
  const el = document.querySelector<HTMLElement>(".search-home");
  if (!el) return;
  if (egg === "gravity") {
    // Integrate each glyph as a ball until it settles back onto its baseline.
    // Keyframes keep the animation off the React render path.
    const letters = el.querySelectorAll<SVGGraphicsElement>("[data-letters] > *");
    letters.forEach((letter, i) => {
      const spin = i % 2 === 0 ? -1 : 1;
      const frames: Keyframe[] = [];
      let v = -(435 + (i % 4) * 36),
        y = 0;
      for (let tick = 0; tick <= 90; tick++) {
        const angle = spin * Math.min(1, -y / 56) * (11 + i * 2);
        frames.push({ transform: "translateY(" + y + "px) rotate(" + angle + "deg)" });
        v += 1190 / 40;
        y += v / 40;
        if (y >= 0) {
          v *= -0.55;
          y = 0;
          if (Math.abs(v) < 32) break;
        }
      }
      frames.push({ transform: "none" });
      letter.animate(frames, { duration: frames.length * 25, delay: i * 93, iterations: 1 });
    });
  } else if (egg === "blink") {
    el.animate([{ opacity: 1 }, { opacity: 0.45 }, { opacity: 1 }], { duration: 850, iterations: 2 });
  } else {
    const spin = egg === "roll";
    el.animate(
      [
        { transform: "none" },
        { transform: spin ? "rotate(180deg) scale(.58)" : "rotate(4deg)" },
        { transform: spin ? "rotate(360deg)" : "none" },
      ],
      { duration: spin ? 1300 : 2400, easing: "ease-in-out" },
    );
  }
}
