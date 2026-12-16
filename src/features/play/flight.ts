export const lanes = ["High", "Middle", "Low"];
export const laneY = [78, 187, 296];
export const deliveries = 10;
export const flightKey = "portfolio.airmail.v1";

export function dateKey(date = new Date()) {
  return date.toISOString().slice(0, 10);
}

// Everyone gets the same route for a UTC date. Each letter arrives a little sooner.
export function flightPlan(day: string) {
  let seed = Number(day.replaceAll("-", ""));
  let lane = 1;
  let time = 0;
  return Array.from({ length: deliveries }, (_, index) => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    lane = (lane + 1 + (seed >>> 31)) % 3;
    time += index ? 2030 - index * 62 : 2450;
    return { lane, time };
  });
}

export function newFlight(day: string) {
  return {
    plan: flightPlan(day),
    time: 0,
    lane: 1,
    y: laneY[1],
    velocity: 0,
    caught: 0,
    results: [] as boolean[],
    trail: [laneY[1]],
    traceAt: 0,
  };
}
export type Flight = ReturnType<typeof newFlight>;

function checkLetter(state: Flight) {
  const letter = state.plan[state.results.length];
  if (!letter) return;
  const caught = Math.abs(state.y - laneY[letter.lane]) < 47;
  state.results.push(caught);
  if (caught) state.caught++;
}

// Fixed upper bound on the physics step makes the plane feel the same on slow displays.
export function advanceFlight(state: Flight, elapsed: number) {
  while (elapsed > 0 && state.results.length < deliveries) {
    const dt = Math.min(elapsed, 1000 / 120);
    const acceleration = (laneY[state.lane] - state.y) * 235 - 27 * state.velocity;
    state.velocity += (acceleration * dt) / 1000;
    state.y += (state.velocity * dt) / 1000;
    state.time += dt;
    if (state.time >= state.traceAt) {
      state.trail.unshift(state.y);
      if (state.trail.length > 18) state.trail.pop();
      state.traceAt = state.time + 32;
    }
    if (state.time >= state.plan[state.results.length].time) checkLetter(state);
    elapsed -= dt;
  }
}

export function takeTurn(state: Flight) {
  const letter = state.plan[state.results.length];
  if (!letter) return;
  state.time = letter.time;
  state.y = laneY[state.lane];
  state.velocity = 0;
  state.trail = [state.y];
  state.traceAt = state.time;
  checkLetter(state);
}

export type Receipt = { day: string; score: number; best: number; number: number };
export function readReceipt(): Receipt | undefined {
  try {
    const item = JSON.parse(localStorage.getItem(flightKey) || "null");
    if (
      item &&
      typeof item.day === "string" &&
      /^\d{4}-\d\d-\d\d$/.test(item.day) &&
      [item.score, item.best].every((n) => Number.isInteger(n) && n >= 0 && n <= deliveries) &&
      item.best >= item.score
    )
      return {
        day: item.day,
        score: item.score,
        best: item.best,
        number: Number.isSafeInteger(item.number) && item.number > 0 ? item.number : 0,
      };
  } catch {
    /* Playing does not require local storage. */
  }
}
export function saveFlight(day: string, score: number) {
  const last = readReceipt();
  const best = last?.day === day ? Math.max(score, last.best) : score;
  try {
    const number = last?.day === day ? last.number + 1 : 1;
    localStorage.setItem(flightKey, JSON.stringify({ day, score, best, number }));
    return { best, saved: true };
  } catch {
    return { best, saved: false };
  }
}
