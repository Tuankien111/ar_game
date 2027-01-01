export function loader(
  base: string,
  progress: (bytes: number) => void,
  send: typeof fetch = fetch,
) {
  const cache = new Map<string, Promise<Blob>>();
  const counts = new Map<string, number>();
  async function download(path: string) {
    const controller = new AbortController();
    const stall = () => controller.abort();
    let timer = setTimeout(stall, 20000);
    try {
      const response = await send(new URL(path, base), {
        signal: controller.signal,
        mode: "same-origin",
      });
      if (!response.ok || !response.body)
        throw Error("HTTP " + response.status);
      const reader = response.body.getReader();
      const chunks: BlobPart[] = [];
      let bytes = 0;
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        if (!value.length) continue;
        clearTimeout(timer);
        timer = setTimeout(stall, 20000);
        chunks.push(value);
        bytes += value.length;
        counts.set(path, bytes);
        let total = 0;
        for (const n of counts.values()) total += n;
        progress(total);
      }
      if (!bytes) throw Error("Empty file");
      return new Blob(chunks, {
        type: path.endsWith(".wasm")
          ? "application/wasm"
          : "application/octet-stream",
      });
    } finally {
      clearTimeout(timer);
    }
  }
  function file(path: string) {
    let task = cache.get(path);
    if (!task) {
      task = download(path).catch((error) => {
        cache.delete(path);
        counts.delete(path);
        throw error;
      });
      cache.set(path, task);
    }
    return task;
  }
  return {
    load: () =>
      Promise.all([
        file("wasm/vision_wasm_module_internal.wasm"),
        file("models/lite.task"),
      ]),
    release() {
      cache.clear();
      counts.clear();
    },
  };
}
