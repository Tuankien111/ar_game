import { cpSync } from "node:fs";
import ssl from "@vitejs/plugin-basic-ssl";
import { defineConfig } from "vitest/config";
export default defineConfig(({ mode }) => {
  cpSync("node_modules/@mediapipe/tasks-vision/wasm", "public/wasm", {
    recursive: true,
    filter: (path) => !path.includes("mask_tracker"),
  });
  return {
    base: "./",
    plugins: mode === "phone" ? [ssl()] : [],
    worker: { format: "es" as const },
    test: { include: ["tests/**/*.test.ts"] },
  };
});
