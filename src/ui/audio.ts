let ctx: AudioContext | undefined;
export function unlock() {
  if (window.AudioContext) {
    ctx ??= new AudioContext();
    void ctx.resume();
  }
}
export function sound(hit: boolean) {
  if (!ctx) return;
  const tone = ctx.createOscillator(),
    vol = ctx.createGain(),
    t = ctx.currentTime;
  tone.type = hit ? "triangle" : "sine";
  tone.frequency.setValueAtTime(hit ? 270 : 540, t);
  tone.frequency.exponentialRampToValueAtTime(hit ? 46 : 190, t + 0.13);
  vol.gain.setValueAtTime(hit ? 0.5 : 0.09, t);
  vol.gain.exponentialRampToValueAtTime(0.001, t + 0.16);
  tone.connect(vol).connect(ctx.destination);
  tone.start();
  tone.stop(t + 0.17);
}
