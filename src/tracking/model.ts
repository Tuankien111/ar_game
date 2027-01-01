import { localFetch } from "./privacy";
import { FilesetResolver, PoseLandmarker } from "@mediapipe/tasks-vision";
globalThis.fetch = localFetch(location.href, globalThis.fetch.bind(globalThis));
export async function model(base: string, delegate: "GPU" | "CPU") {
  const files = await FilesetResolver.forVisionTasks(
    base + "wasm",
    typeof document === "undefined",
  );
  return PoseLandmarker.createFromOptions(files, {
    baseOptions: { modelAssetPath: base + "models/lite.task", delegate },
    runningMode: "VIDEO",
    numPoses: 1,
  });
}
