import "./ui/style.css";
import { camera } from "./camera/open";
import { match, type Zone } from "./combat/match";
import type { Point, Strike } from "./combat/config";
import { gestures } from "./input/gestures";
import { gloves } from "./render/gloves";
import { effect, overlay } from "./render/overlay";
import { Euro } from "./tracking/filter";
import { track, loading } from "./tracking/run";
import { cover, Hint, zones, type Mark } from "./tracking/zones";
import { sound, unlock } from "./ui/audio";

const get = <T extends HTMLElement = HTMLElement>(s: string) =>
  document.querySelector<T>(s)!;
const video = get<HTMLVideoElement>("video"),
  area = get("main"),
  panel = get("section"),
  hud = get("header"),
  start = get<HTMLButtonElement>("#start"),
  mute = get("#mute");
const hp = get("#hp"),
  sp = get("#sp"),
  health = get<HTMLMeterElement>("#health"),
  energy = get<HTMLMeterElement>("#energy"),
  combo = get("i"),
  status = get("output"),
  stats = get("code");
const debug = new URLSearchParams(location.search).get("debug") === "1",
  quiet = matchMedia("(prefers-reduced-motion: reduce)");
const canvas = get<HTMLCanvasElement>("#zones"),
  paint = overlay(canvas);
const clock = () => performance.now(),
  game = match(clock),
  cam = camera(video, fail);
let view: ReturnType<typeof gloves> | undefined,
  stopTracking = () => {},
  raf = 0,
  active = false,
  muted = false;
let target: ReturnType<typeof zones>,
  points: (Point | undefined)[] = [],
  marks: Mark[] = [],
  seen = -Infinity,
  hint = new Hint();
const filters = Array.from({ length: 66 }, () => new Euro());
let partial = false;
let since = 0,
  frames = 0,
  results = 0,
  total = 0,
  engine = "";
function locked() {
  return !!target && clock() - seen < 300;
}
function project() {
  points = marks.map((p) =>
    p.visibility >= 0.5
      ? cover(p, video.videoWidth, video.videoHeight, innerWidth, innerHeight)
      : undefined,
  );
  return zones(points, innerWidth, innerHeight);
}
function resize() {
  const ratio = Math.min(2, devicePixelRatio);
  canvas.width = innerWidth * ratio;
  canvas.height = innerHeight * ratio;
  canvas.getContext("2d")!.scale(ratio, ratio);
  view?.resize(innerWidth, innerHeight, ratio);
  if (target && video.videoWidth) target = project();
}
window.addEventListener("resize", resize);
video.addEventListener("resize", resize);
function receive(raw: Mark[], latency: number, name: string) {
  results++;
  total += latency;
  engine = name;
  const now = clock();
  if (!locked()) for (const f of filters) f.reset();
  if (!raw.length) {
    partial = false;
    hint.update("", now);
    return;
  }
  marks = raw.map(({ x, y, visibility }, i) => {
    const a = filters[i * 2],
      b = filters[i * 2 + 1];
    if (visibility < 0.5) {
      a.reset();
      b.reset();
      return { x, y, visibility };
    }
    return { x: a.sample(x, now), y: b.sample(y, now), visibility };
  });
  const previous = points;
  const next = project();
  partial = !next;
  if (!next) points = previous;
  hint.update(next?.hint ?? "Lùi lại", now);
  if (next) {
    target = next;
    seen = now;
  }
}
function impact(p: Strike, z: Zone, damage: number) {
  effect(p, z, damage, quiet.matches);
  if (!muted) sound(!!damage);
}
let rematchTimer = 0;
function draw() {
  const now = clock(),
    ok = locked();
  if (!ok) view!.clear();
  game.update(ok ? target!.test : null, impact);
  const s = game.state;
  const h = Math.ceil(s.health),
    e = Math.floor(s.stamina);
  if (health.value !== h || !hp.textContent) {
    health.value = h;
    hp.textContent = String(h);
  }
  if (energy.value !== e || !sp.textContent) {
    energy.value = e;
    sp.textContent = String(e);
  }
  const label = ok
    ? hint.value || "Đã khóa mục tiêu"
    : !engine
      ? loading || "Đang khởi động nhận dạng…"
      : partial && hint.value
        ? "Lùi lại · Hướng camera vào một người"
        : "Hướng camera vào một người";
  if (status.textContent !== label) status.textContent = label;
  const chain = s.combo ? "Liên hoàn ×" + s.combo : "";
  if (combo.textContent !== chain) combo.textContent = chain;
  paint(target, points, debug, !ok);
  view!.draw(now, innerWidth, innerHeight, quiet.matches);
  frames++;
  if (debug && now - since >= 1000) {
    const rate = 1000 / (now - since);
    stats.textContent =
      Math.round(frames * rate) +
      " FPS · " +
      (results * rate).toFixed(1) +
      " lần/s · " +
      Math.round(total / (results || 1)) +
      " ms · " +
      engine;
    since = now;
    frames = results = total = 0;
  }
  if (!s.health) {
    input.clear();
    view!.clear();
    showPanel("Hạ đo ván!", "Bạn đã thắng.", "Đấu lại");
    start.disabled = true;
    rematchTimer = window.setTimeout(() => {
      start.disabled = false;
    }, 600);
    return;
  }
  raf = requestAnimationFrame(draw);
}
function stop() {
  clearTimeout(rematchTimer);
  active = false;
  cancelAnimationFrame(raf);
  stopTracking();
  cam.stop();
  input.clear();
  game.cancel();
  view?.dispose();
  view = undefined;
  target = undefined;
  seen = -Infinity;
  hint = new Hint();
  engine = "";
  partial = false;
  marks = [];
  points = [];
}
function showPanel(title: string, note: string, button: string) {
  get("h1").textContent = title;
  get("p").textContent = note;
  get("footer").hidden = true;
  panel.hidden = false;
  hud.hidden = true;
  start.disabled = false;
  start.textContent = button;
}
function fail(note: string) {
  stop();
  showPanel("Tạm dừng", note, "Thử lại");
}
start.onclick = async () => {
  if (start.disabled) return;
  if (!game.state.health) {
    game.reset();
    if (active) {
      panel.hidden = true;
      hud.hidden = false;
      since = clock();
      frames = results = total = 0;
      draw();
      return;
    }
  }
  start.disabled = true;
  start.textContent = "Đang mở…";
  active = true;
  try {
    unlock();
    if (!(await cam.start())) return;
    game.resume();
    view = gloves(get("#gloves"));
    resize();
    panel.hidden = true;
    hud.hidden = false;
    since = clock();
    frames = results = total = 0;
    stopTracking = track(video, receive, (reason) =>
      fail(reason || "Không tải được bộ nhận dạng. Hãy kiểm tra kết nối."),
    );
    draw();
  } catch {
    fail("Không khởi động được đồ họa. Hãy kiểm tra WebGL.");
  }
};
function pause() {
  if (active) {
    stop();
    showPanel("Tạm dừng", "Camera đã tắt.", "Tiếp tục");
  }
}
document.addEventListener("visibilitychange", () => {
  if (document.hidden) pause();
});
window.addEventListener("pagehide", pause);
mute.onclick = () => {
  muted = !muted;
  mute.textContent = muted ? "Bật âm" : "Tắt âm";
};
const input = gestures((p) => {
  const strike = game.launch(p, locked());
  if (strike) view?.strike(strike);
});
area.onpointerdown = (e) => {
  area.setPointerCapture(e.pointerId);
  input.down(e.pointerId, e.clientX, e.clientY);
};
area.onpointerup = (e) =>
  input.release(e.pointerId, e.clientX, e.clientY, innerWidth);
area.onpointercancel = (e) => input.cancel(e.pointerId);
area.oncontextmenu = (e) => e.preventDefault();
