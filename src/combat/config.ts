export const rules = {
  health: 100,
  stamina: 100,
  regen: 15,
  head: 1.5,
  window: 1000,
  chain: 3,
  bonus: 1.2,
  flight: 145,
  recovery: 100,
  moves: {
    left: { damage: 4, cost: 5, cooldown: 250 },
    right: { damage: 6, cost: 8, cooldown: 400 },
    hook: { damage: 9, cost: 14, cooldown: 600 },
    upper: { damage: 12, cost: 20, cooldown: 800 },
  },
};
export type Point = { x: number; y: number };
export type Punch = Point & {
  hand: "left" | "right";
  move: keyof typeof rules.moves;
};
export type Strike = Punch & { start: number };
