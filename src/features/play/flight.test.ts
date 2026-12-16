import { test, expect } from "vitest";
import { advanceFlight, deliveries, flightPlan, laneY, newFlight, takeTurn } from "./flight";
const day = "2026-12-16";

test("routes change daily, avoid repeated lanes and leave time to steer", () => {
  const plan = flightPlan(day);
  expect(plan).toHaveLength(deliveries);
  expect(plan).toEqual(flightPlan(day));
  expect(plan).not.toEqual(flightPlan("2026-12-17"));
  for (const [index, letter] of plan.entries()) {
    expect(laneY[letter.lane]).toBeDefined();
    expect(letter.lane).not.toBe(plan[index - 1]?.lane ?? 1);
    expect(letter.time - (plan[index - 1]?.time ?? 0)).toBeGreaterThan(1400);
  }
});

test("a well-timed flight can collect every envelope at different refresh rates", () => {
  for (const hz of [10, 30, 60, 120]) {
    const flight = newFlight(day);
    while (flight.results.length < deliveries && flight.time < 24000) {
      flight.lane = flight.plan[flight.results.length].lane;
      advanceFlight(flight, 1000 / hz);
    }
    expect(flight.caught).toBe(deliveries);
    advanceFlight(flight, 500);
    expect(flight.results).toHaveLength(deliveries);
  }
});

test("one untimed turn consumes exactly one letter and scores once", () => {
  const flight = newFlight(day);
  for (const [i, letter] of flight.plan.entries()) {
    flight.lane = (letter.lane + (i % 2)) % 3;
    takeTurn(flight);
    expect(flight.results.length).toBe(i + 1);
    expect(flight.results[i]).toBe(i % 2 === 0);
  }
  takeTurn(flight);
  expect(flight.caught).toBe(5);
  expect(flight.results).toHaveLength(deliveries);
});
