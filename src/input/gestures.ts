import type { Point, Punch } from "../combat/config";
export function gestures(send: (p: Punch) => void) {
  const active = new Map<number, Point>();
  function move(id: number, x: number, y: number, width: number, end = false) {
    const p = active.get(id);
    if (!p) return;
    const dx = Math.abs(x - p.x),
      up = p.y - y;
    const hand = p.x < width / 2 ? "left" : "right";
    const kind =
      dx >= 32 && dx >= Math.abs(up)
        ? "hook"
        : up >= 32 && up > dx
          ? "upper"
          : null;
    if (kind || end) {
      active.delete(id);
      if (kind || Math.hypot(dx, up) < 32)
        send({ hand, move: kind ?? hand, x, y });
    }
  }
  return {
    down: (id: number, x: number, y: number) => active.set(id, { x, y }),
    move,
    cancel: (id: number) => active.delete(id),
    clear: () => active.clear(),
  };
}
