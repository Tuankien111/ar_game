import { FilesetResolver, PoseLandmarker } from "@mediapipe/tasks-vision";
export async function model(base: string, delegate: "GPU" | "CPU") {
  const files = await FilesetResolver.forVisionTasks(base + "wasm", true);
  return PoseLandmarker.createFromOptions(files, {
    baseOptions: { modelAssetPath: base + "models/lite.task", delegate },
    runningMode: "VIDEO",
    numPoses: 1,
  });
}
