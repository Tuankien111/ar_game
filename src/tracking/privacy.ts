// Return a local acknowledgement so MediaPipe does not retry metrics uploads.
export function localFetch(base: string, send: typeof fetch): typeof fetch {
  return async (input, init) => {
    const url = new URL(
      input instanceof Request ? input.url : String(input),
      base,
    );
    if (url.origin !== new URL(base).origin)
      return new Response(null, { status: 204 });
    return send(input, { ...init, mode: "same-origin" });
  };
}
