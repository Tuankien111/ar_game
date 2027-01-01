import { afterEach, it, expect, vi } from "vitest";
import { loader } from "../src/tracking/loader";
const base = "https://game.test/";
afterEach(() => {
  vi.useRealTimers();
});
it("reports decoded bytes and shares slow downloads across attempts", async () => {
  vi.useFakeTimers();
  const progress = vi.fn();
  const send = vi.fn(
    async () =>
      new Response(
        new ReadableStream({
          start(c) {
            for (let i = 1; i <= 3; i++)
              setTimeout(() => {
                c.enqueue(new Uint8Array(4));
                if (i === 3) c.close();
              }, i * 10000);
          },
        }),
        { headers: { "Content-Length": "2" } },
      ),
  );
  const assets = loader(base, progress, send);
  const first = assets.load(),
    second = assets.load();
  await vi.advanceTimersByTimeAsync(30000);
  expect(progress.mock.calls.flat()).toEqual([4, 8, 12, 16, 20, 24]);
  expect((await first)[0]).toBe((await second)[0]);
  await assets.load();
  expect(send).toHaveBeenCalledTimes(2);
  expect(vi.getTimerCount()).toBe(0);
});
it("aborts after 20 seconds without bytes and retries just that file", async () => {
  vi.useFakeTimers();
  const send = vi.fn<typeof fetch>(async () => new Response("done"));
  send.mockImplementationOnce(
    async (_, init) =>
      new Response(
        new ReadableStream({
          start(c) {
            setTimeout(() => c.enqueue(new Uint8Array(1)), 5000);
            init!.signal!.addEventListener("abort", () =>
              c.error(Error("stall")),
            );
          },
        }),
      ),
  );
  const assets = loader(base, vi.fn(), send);
  const failed = expect(assets.load()).rejects.toThrow("stall");
  await vi.advanceTimersByTimeAsync(24999);
  expect(send.mock.calls[0][1]?.signal?.aborted).toBe(false);
  await vi.advanceTimersByTimeAsync(1);
  await failed;
  expect(await assets.load()).toHaveLength(2);
  expect(send).toHaveBeenCalledTimes(3);
});
it("retries HTTP errors", async () => {
  const send = vi
    .fn(async () => new Response("OK"))
    .mockResolvedValueOnce(new Response(null, { status: 503 }));
  const assets = loader(base, vi.fn(), send);
  await expect(assets.load()).rejects.toThrow("HTTP 503");
  await assets.load();
  expect(send).toHaveBeenCalledTimes(3);
});
