import { localFetch } from "./privacy";
import { PoseLandmarker } from "@mediapipe/tasks-vision";
globalThis.fetch = localFetch(location.href, globalThis.fetch.bind(globalThis));
export async function model(
  base: string,
  delegate: "GPU" | "CPU",
  urls: string[],
) {
  // Both threads use the same ES module binary. MediaPipe clears ModuleFactory after each creation.
  const glue = await import(
    /* @vite-ignore */ base + "wasm/vision_wasm_module_internal.js"
  );
  Object.assign(globalThis, { ModuleFactory: glue.default });
  const files = { wasmLoaderPath: "", wasmBinaryPath: urls[0] };
  return PoseLandmarker.createFromOptions(files, {
    baseOptions: { modelAssetPath: urls[1], delegate },
    runningMode: "VIDEO",
    numPoses: 1,
  });
}
