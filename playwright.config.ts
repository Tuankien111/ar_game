import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "./tests",
  testMatch: /game\.spec\.ts$/,
  workers: 1,
  use: {
    baseURL: "http://127.0.0.1:5191",
    channel: process.platform === "win32" ? "msedge" : undefined,
    hasTouch: true,
    launchOptions: {
      args: [
        "--use-fake-device-for-media-stream",
        "--use-fake-ui-for-media-stream",
        "--enable-unsafe-swiftshader",
      ],
    },
  },
  webServer: {
    command:
      "node node_modules/vite/bin/vite.js --host 127.0.0.1 --port 5191 --strictPort",
    url: "http://127.0.0.1:5191",
  },
});
