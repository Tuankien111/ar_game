import type { Mark } from "./zones";
import { loader } from "./loader";
const base = new URL("./", document.baseURI).href;
const networkError =
  "Tải dữ liệu bị gián đoạn. Hãy kiểm tra kết nối mạng và thử lại.";
export let loading = "";
const assets = loader(base, (bytes) => {
  const label =
    "Đang tải nhận dạng · " +
    (bytes / 1e6).toFixed(1).replace(".", ",") +
    " MB";
  if (loading !== networkError && label !== loading) display(label);
});
function display(text: string) {
  document.getElementById("retry")!.hidden = text !== networkError;
  loading = text;
  document.getElementById("progress")!.textContent = text;
}
function preload() {
  if (!loading || loading === networkError) display("Đang tải nhận dạng…");
  return assets.load().then(
    (files) => {
      display("");
      return files;
    },
    () => {
      display(networkError);
      return null;
    },
  );
}
document.getElementById("retry")!.onclick = () => {
  void preload();
};
void preload();
export type Receive = (points: Mark[], latency: number, engine: string) => void;
export function track(
  video: HTMLVideoElement,
  receive: Receive,
  fail: (reason?: string) => void,
) {
  let urls: string[] = [];
  function release() {
    for (const url of urls) URL.revokeObjectURL(url);
    urls = [];
  }
  let stopped = false,
    attempt = 0,
    last = -1,
    lastFrame = -1,
    dispose = () => {};
  async function begin() {
    dispose();
    if (stopped) return;
    if (attempt === 4) {
      release();
      fail();
      return;
    }
    // Reuse object URLs across initialization attempts until the first inference succeeds.
    if (!urls.length) {
      const files = await preload();
      if (stopped) return;
      if (!files) {
        display("");
        fail(networkError);
        return;
      }
      urls = files.map((file) => URL.createObjectURL(file));
      assets.release();
    }
    const id = ++attempt,
      delegate = id % 2 ? "GPU" : "CPU",
      thread = id <= 2;
    let worker: Worker | undefined,
      pose: Awaited<ReturnType<typeof import("./model").model>> | undefined;
    let busy = true,
      origin = 0,
      callback = 0;
    const rvfc = typeof video.requestVideoFrameCallback === "function";
    const valid = () => !stopped && id === attempt;
    function retry(e: unknown) {
      if (valid()) {
        console.warn("Pose", id, e);
        void begin();
      }
    }
    let timer = setTimeout(() => retry("timeout"), 25000);
    dispose = () => {
      clearTimeout(timer);
      if (rvfc) video.cancelVideoFrameCallback(callback);
      else cancelAnimationFrame(callback);
      worker?.terminate();
      pose?.close();
    };
    const engine = delegate + (thread ? " · Worker" : " · Luồng chính");
    function result(points: Mark[]) {
      if (!valid()) return;
      clearTimeout(timer);
      busy = false;
      if (urls.length) release();
      receive(points, performance.now() - origin, engine);
    }
    function next() {
      callback = rvfc
        ? video.requestVideoFrameCallback(frame)
        : requestAnimationFrame(frame);
    }
    async function frame(now: number, meta?: VideoFrameCallbackMetadata) {
      if (!valid()) return;
      next();
      const key =
        meta?.presentedFrames ??
        (video.getVideoPlaybackQuality?.().totalVideoFrames ||
          video.currentTime);
      if (busy || lastFrame === key || video.readyState < 2) return;
      busy = true;
      lastFrame = key;
      origin = meta?.captureTime ?? meta?.presentationTime ?? now;
      last = Math.max(last + 1, Math.round(now));
      try {
        if (worker) {
          timer = setTimeout(() => retry("frame timeout"), 15000);
          const bitmap = await createImageBitmap(video);
          if (!valid()) {
            bitmap.close();
            return;
          }
          worker.postMessage({ frame: bitmap, time: last }, [bitmap]);
        } else result(pose!.detectForVideo(video, last).landmarks[0] ?? []);
      } catch (e) {
        retry(e);
      }
    }
    function ready() {
      clearTimeout(timer);
      busy = false;
      next();
    }
    try {
      if (thread) {
        if (!globalThis.createImageBitmap || !globalThis.OffscreenCanvas) {
          retry("unsupported");
          return;
        }
        worker = new Worker(new URL("./worker.ts", import.meta.url), {
          type: "module",
        });
        worker.onerror = retry;
        worker.onmessage = ({ data }) => {
          if (!valid()) return;
          if (data.error) retry(data.error);
          else if (data.ready) ready();
          else result(data.points);
        };
        worker.postMessage({ base, delegate, urls });
      } else {
        const { model } = await import("./model");
        pose = await model(base, delegate, urls);
        if (!valid()) {
          pose.close();
          return;
        }
        ready();
      }
    } catch (e) {
      retry(e);
    }
  }
  void begin();
  return () => {
    stopped = true;
    release();
    dispose();
  };
}
