import type { Point } from "../combat/config";
export type Mark = Point & { visibility: number };
export function cover(p: Point, vw: number, vh: number, w: number, h: number) {
  const s = Math.max(w / vw, h / vh);
  return { x: (p.x - 0.5) * vw * s + w / 2, y: (p.y - 0.5) * vh * s + h / 2 };
}
type Visible = Point | undefined;
const mid = (a: Point, b: Point) => ({
  x: (a.x + b.x) / 2,
  y: (a.y + b.y) / 2,
});
const distance = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y);
export function zones(points: Visible[], w: number, h: number) {
  const [a, b] = [points[11], points[12]];
  if (!a || !b) return;
  const center = mid(a, b),
    span = distance(a, b);
  let c = points[24],
    d = points[23];
  if (!c || !d || c.y > h || d.y > h) {
    c = { x: b.x, y: b.y + span / 0.6 };
    d = { x: a.x, y: a.y + span / 0.6 };
  }
  const hips = mid(c, d),
    origin = mid(center, hips);
  const size = Math.max(span, 0.6 * distance(center, hips));
  const face = [points[0], points[7], points[8]].filter((p): p is Point => !!p);
  const head = face.length ? { x: 0, y: 0 } : undefined;
  if (head)
    for (const p of face) {
      head.x += p.x / face.length;
      head.y += p.y / face.length;
    }
  const torso = [a, b, c, d].map((p) => ({
    x: origin.x + (p.x - origin.x) * 1.1,
    y: origin.y + (p.y - origin.y) * 1.1,
  }));
  const radius = 0.385 * size;
  const inside = (p: Point) => p.x >= 0 && p.x <= w && p.y >= 0 && p.y <= h;
  const hint =
    !head || !inside(head) || !inside(a) || !inside(b)
      ? "Lùi lại"
      : size < w * 0.15
        ? "Lại gần hơn"
        : "";
  function test(p: Point) {
    if (head && distance(head, p) <= radius) return "head";
    let inBody = false;
    for (let i = 0, j = 3; i < 4; j = i++) {
      const u = torso[i],
        v = torso[j];
      if (
        u.y > p.y !== v.y > p.y &&
        p.x < ((v.x - u.x) * (p.y - u.y)) / (v.y - u.y) + u.x
      )
        inBody = !inBody;
    }
    return inBody ? "body" : "miss";
  }
  return { head, radius, torso, size, hint, test, center, hips };
}
export class Hint {
  value = "";
  private since = 0;
  private candidate = "";
  update(next: string, now: number) {
    if (next !== this.candidate) {
      this.candidate = next;
      this.since = now;
    }
    if (now - this.since >= 250) this.value = next;
    return this.value;
  }
}
