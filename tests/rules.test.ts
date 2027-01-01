import { localFetch } from "../src/tracking/privacy";
import { it, expect, vi } from "vitest";
import { cover, Hint, zones } from "../src/tracking/zones";
import { Euro } from "../src/tracking/filter";
import { match } from "../src/combat/match";
import { gestures } from "../src/input/gestures";
import type { Point, Punch } from "../src/combat/config";

it("projects in CSS pixels across rotation and both crop directions", () => {
  expect(cover({ x: 0.25, y: 0.5 }, 800, 400, 300, 600)).toEqual({
    x: -150,
    y: 300,
  });
  expect(cover({ x: 0.5, y: 0.75 }, 400, 800, 600, 300)).toEqual({
    x: 300,
    y: 450,
  });
  expect(cover({ x: 1, y: 0 }, 300, 600, 300, 600)).toEqual({ x: 300, y: 0 });
});
function pose(span = 100, hips = true) {
  const p: Point[] = [];
  p[0] = { x: 150, y: 50 };
  p[11] = { x: 150 - span / 2, y: 100 };
  p[12] = { x: 150 + span / 2, y: 100 };
  if (hips) {
    p[23] = { x: 130, y: 250 };
    p[24] = { x: 170, y: 250 };
  }
  return p;
}
it("expands frontal zones and preserves scale side-on", () => {
  const z = zones(pose(), 300, 500)!;
  expect(z.size).toBe(100);
  expect(z.test({ x: 188, y: 50 })).toBe("head");
  expect(z.test({ x: 98, y: 100 })).toBe("body");
  expect(z.test({ x: 210, y: 170 })).toBe("miss");
  expect(zones(pose(20), 300, 500)?.size).toBe(90);
  expect(zones(pose(100, false), 300, 500)?.test({ x: 150, y: 220 })).toBe(
    "body",
  );
  expect(zones(pose(), 300, 200)?.hips.y).toBeCloseTo(266.667);
});
it("debounces distance changes", () => {
  expect(zones(pose(20, false), 300, 500)?.hint).toBe("Lại gần hơn");
  const p = pose();
  delete p[0];
  expect(zones(p, 300, 500)?.hint).toBe("Lùi lại");
  const hint = new Hint();
  hint.update("near", 0);
  hint.update("", 120);
  expect(hint.update("near", 200)).toBe("");
  expect(hint.update("near", 451)).toBe("near");
});
it("smooths jitter, follows large movements and resets", () => {
  const f = new Euro();
  expect(f.sample(0, 0)).toBe(0);
  expect(f.sample(0.01, 30)).toBeLessThan(0.005);
  expect(f.sample(1, 60)).toBeGreaterThan(0.8);
  f.reset();
  expect(f.sample(0.2, 90)).toBe(0.2);
});
it("tracks thumbs independently and uses release coordinates", () => {
  const send = vi.fn(),
    g = gestures(send);
  g.down(1, 20, 90);
  g.down(2, 270, 90);
  expect(send).not.toHaveBeenCalled();
  g.down(4, 10, 10);
  g.release(4, 10, 100, 300);
  g.release(2, 200, 90, 300);
  g.release(1, 20, 50, 300);
  expect(send.mock.calls.map((c) => c[0])).toEqual([
    { hand: "right", move: "hook", x: 200, y: 90 },
    { hand: "left", move: "upper", x: 20, y: 50 },
  ]);
  g.down(3, 50, 90);
  g.cancel(3);
  g.release(3, 50, 90, 300);
  for (const x of [20, 250]) {
    g.down(1, x, 0);
    g.release(1, x, 0, 300);
  }
  expect(send.mock.calls.map((c) => c[0].move)).toEqual([
    "hook",
    "upper",
    "left",
    "right",
  ]);
});
function setup() {
  let t = 0;
  const m = match(() => t),
    impact = vi.fn();
  return {
    m,
    impact,
    at: (now: number) => (t = now),
    launch: (move: Punch["move"] = "left", valid = true) =>
      m.launch(
        { x: 0, y: 0, hand: move === "right" ? "right" : "left", move },
        valid,
      ),
  };
}
it.each([
  ["left", 4, 5, 250],
  ["right", 6, 8, 400],
  ["hook", 9, 14, 600],
  ["upper", 12, 20, 800],
] as const)("charges and enforces %s cooldown", (move, dmg, cost, cd) => {
  const { at, m, launch, impact } = setup();
  launch(move);
  expect(m.state.stamina).toBe(100 - cost);
  at(144);
  m.update(() => "miss", impact);
  expect(impact).not.toHaveBeenCalled();
  at(145);
  m.update(() => "body", impact);
  expect(m.state.health).toBe(100 - dmg);
  at(cd - 1);
  expect(launch(move)).toBeUndefined();
  at(cd);
  expect(launch(move)).toBeDefined();
});
it("refunds loss before contact and ignores unlocked input", () => {
  const { at, m, launch, impact } = setup();
  expect(launch("left", false)).toBeUndefined();
  launch();
  at(150);
  m.update(null, impact);
  expect(m.state.stamina).toBe(100);
  expect(impact).not.toHaveBeenCalled();
});
it("applies head and third hit bonuses, resets at one second or miss", () => {
  const { at, m, launch, impact } = setup();
  for (const t of [0, 999, 1998, 2998, 3300]) {
    at(t);
    launch();
    at(t + 145);
    m.update(() => (t === 3300 ? "miss" : "head"), impact);
  }
  expect(impact.mock.calls.map((c) => +c[2].toFixed(2))).toEqual([
    6, 6, 7.2, 6, 0,
  ]);
  expect(m.state.combo).toBe(0);
});
it("misses spend stamina, regeneration caps and shortage blocks", () => {
  const { at, m, launch, impact } = setup();
  for (let i = 0; i < 11; i++) {
    at(i * 800);
    launch("upper");
    at(i * 800 + 145);
    m.update(() => "miss", impact);
  }
  at(8800);
  expect(launch("upper")).toBeUndefined();
  expect(m.state.stamina).toBeCloseTo(12);
  at(20000);
  m.update(null, impact);
  expect(m.state.stamina).toBe(100);
});
it("stops at knockout and resets for rematch", () => {
  const { at, m, launch, impact } = setup();
  for (let i = 0; i < 6; i++) {
    at(i * 800);
    launch("upper");
    at(i * 800 + 145);
    m.update(() => "head", impact);
  }
  expect(m.state.health).toBe(0);
  expect(launch()).toBeUndefined();
  m.reset();
  expect(m.state).toEqual({ health: 100, stamina: 100, combo: 0 });
  expect(launch("upper")).toBeDefined();
});

it("excludes paused time from recovery", () => {
  const { at, m, launch, impact } = setup();
  launch("upper");
  at(200);
  m.update(() => "body", impact);
  at(10200);
  m.resume();
  at(10400);
  m.update(null, impact);
  expect(m.state.stamina).toBe(86);
});
it("acknowledges metrics locally and only fetches same-origin assets", async () => {
  const send = vi.fn(async () => new Response("asset"));
  const safe = localFetch("https://game.test/path/", send);
  expect(await (await safe("model.task")).text()).toBe("asset");
  for (const input of [
    "//other.test",
    new URL("https://other.test"),
    new Request("https://other.test/log", { method: "POST" }),
  ]) {
    expect((await safe(input)).status).toBe(204);
  }
  expect(send).toHaveBeenCalledExactlyOnceWith("model.task", {
    mode: "same-origin",
  });
});
