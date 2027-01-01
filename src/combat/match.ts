import { rules as r, type Punch, type Strike, type Point } from "./config";
export type Zone = "head" | "body" | "miss";
export function match(clock: () => number) {
  let last = clock(),
    hit = -Infinity;
  const state = { health: r.health, stamina: r.stamina, combo: 0 };
  const pending: Strike[] = [];
  const ready = new Map<Punch["move"], number>();
  function tick() {
    const now = clock();
    state.stamina = Math.min(
      r.stamina,
      state.stamina + ((now - last) * r.regen) / 1000,
    );
    last = now;
    if (now - hit >= r.window) state.combo = 0;
    return now;
  }
  function cancel() {
    for (const p of pending) {
      state.stamina = Math.min(r.stamina, state.stamina + r.moves[p.move].cost);
      ready.delete(p.move);
    }
    pending.length = 0;
  }
  return {
    state,
    cancel,
    resume() {
      last = clock();
    },
    reset() {
      cancel();
      ready.clear();
      last = clock();
      hit = -Infinity;
      Object.assign(state, { health: r.health, stamina: r.stamina, combo: 0 });
    },
    launch(p: Punch, locked: boolean) {
      const start = tick(),
        m = r.moves[p.move];
      if (
        !locked ||
        !state.health ||
        start < (ready.get(p.move) ?? 0) ||
        state.stamina < m.cost ||
        pending.some((q) => q.hand === p.hand)
      )
        return;
      state.stamina -= m.cost;
      ready.set(p.move, start + m.cooldown);
      const strike = { ...p, start };
      pending.push(strike);
      return strike;
    },
    update(
      zone: ((p: Point) => Zone) | null,
      impact: (p: Strike, z: Zone, damage: number) => void,
    ) {
      const now = tick();
      if (!zone) {
        cancel();
        return;
      }
      while (pending.length && now - pending[0].start >= r.flight) {
        const p = pending.shift()!,
          z = zone(p);
        if (z === "miss") state.combo = 0;
        else {
          hit = now;
          state.combo = (state.combo % r.chain) + 1;
        }
        const damage =
          z === "miss"
            ? 0
            : r.moves[p.move].damage *
              (z === "head" ? r.head : 1) *
              (state.combo === r.chain ? r.bonus : 1);
        state.health = Math.max(0, state.health - damage);
        impact(p, z, damage);
        if (!state.health) {
          cancel();
          break;
        }
      }
    },
  };
}
