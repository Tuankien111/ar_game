import { model } from "./model";
let pose: Awaited<ReturnType<typeof model>>;
self.onmessage = async ({ data: { base, delegate, urls, frame, time } }) => {
  try {
    if (base) {
      pose = await model(base, delegate, urls);
      self.postMessage({ ready: true });
    } else
      self.postMessage({
        points: pose.detectForVideo(frame, time).landmarks[0] ?? [],
      });
  } catch (error) {
    self.postMessage({ error: String(error) });
  } finally {
    frame?.close();
  }
};
