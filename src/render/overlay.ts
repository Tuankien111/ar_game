import type { Point } from "../combat/config";
import type { Zone } from "../combat/match";
import type { zones } from "../tracking/zones";
const bones = [
  [0, 7],
  [0, 8],
  [11, 12],
  [11, 13],
  [13, 15],
  [12, 14],
  [14, 16],
  [11, 23],
  [12, 24],
  [23, 24],
  [23, 25],
  [25, 27],
  [24, 26],
  [26, 28],
];
export function overlay(canvas: HTMLCanvasElement) {
  const c = canvas.getContext("2d")!;
  function line(a: Point, b: Point) {
    c.moveTo(a.x, a.y);
    c.lineTo(b.x, b.y);
  }
  return (
    z: ReturnType<typeof zones>,
    points: (Point | undefined)[],
    debug: boolean,
    lost: boolean,
  ) => {
    c.clearRect(0, 0, innerWidth, innerHeight);
    if (!z) return;
    c.globalAlpha = lost ? 0.25 : 1;
    const s = z.size,
      x = z.center.x,
      y = z.center.y;
    c.strokeStyle = "#ffee75";
    c.lineWidth = 3;
    c.beginPath();
    for (let i = -1; i <= 1; i += 2)
      for (let j = -1; j <= 1; j += 2) {
        const l = x + i * 0.83 * s,
          t = j < 0 ? y - s : z.hips.y + 0.15 * s;
        c.moveTo(l - i * 0.21 * s, t);
        c.lineTo(l, t);
        c.lineTo(l, t - j * 0.21 * s);
      }
    c.stroke();
    if (!debug) return;
    c.beginPath();
    for (const [i, j] of bones)
      if (points[i] && points[j]) line(points[i]!, points[j]!);
    c.strokeStyle = "#76ffff";
    c.stroke();
    c.beginPath();
    for (const p of z.torso) c.lineTo(p.x, p.y);
    c.closePath();
    if (z.head) {
      c.moveTo(z.head.x + z.radius, z.head.y);
      c.arc(z.head.x, z.head.y, z.radius, 0, Math.PI * 2);
    }
    c.strokeStyle = "#ff5891";
    c.fillStyle = "#ff589133";
    c.fill();
    c.stroke();
  };
}
export function effect(p: Point, z: Zone, damage: number, quiet: boolean) {
  const el = document.createElement("strong");
  el.className = z === "miss" ? "miss" : "hit";
  el.textContent = z === "miss" ? "HỤT!" : "★ BỐP! ★";
  const label = document.createElement("span");
  if (damage)
    label.textContent =
      (z === "head" ? "Đầu" : "Thân") +
      " −" +
      Number(damage.toFixed(2)).toLocaleString("vi");
  el.append(label);
  el.style.left = p.x + "px";
  el.style.top = p.y + "px";
  document.body.append(el);
  setTimeout(() => el.remove(), 550);
  if (damage && !quiet) {
    navigator.vibrate?.(22);
    document
      .querySelector("header")
      ?.animate(
        [
          { transform: "translateX(-4px)" },
          { transform: "translateX(4px)" },
          { transform: "none" },
        ],
        100,
      );
  }
}
