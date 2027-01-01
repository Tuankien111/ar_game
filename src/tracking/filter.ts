export class Euro {
  private time = -1;
  private value = 0;
  private speed = 0;
  private raw = 0;
  reset() {
    this.time = -1;
  }
  sample(x: number, t: number) {
    if (this.time < 0) {
      this.speed = 0;
      this.value = x;
    } else {
      const dt = Math.max(0.001, (t - this.time) / 1000);
      const alpha = (hz: number) => 1 / (1 + 1 / (2 * Math.PI * hz * dt));
      this.speed += alpha(1) * ((x - this.raw) / dt - this.speed);
      this.value += alpha(1.6 + 8 * Math.abs(this.speed)) * (x - this.value);
    }
    this.raw = x;
    this.time = t;
    return this.value;
  }
}
