export const loading = "";
export function track(video, receive) {
  const timer = setInterval(() => {
    const marks = Array.from({ length: 33 }, () => ({
      x: 0,
      y: 0,
      visibility: 0,
    }));
    const set = (i, x, y) =>
      (marks[i] = {
        x:
          0.5 +
          ((x - 0.5) * innerWidth * video.videoHeight) /
            (innerHeight * video.videoWidth),
        y,
        visibility: 1,
      });
    set(0, 0.45, 0.34);
    set(11, 0.35, 0.46);
    set(12, 0.65, 0.46);
    set(23, 0.4, 0.68);
    set(24, 0.6, 0.68);
    receive(window.lost ? [] : marks, 5, "fixture");
  }, 33);
  return () => clearInterval(timer);
}
