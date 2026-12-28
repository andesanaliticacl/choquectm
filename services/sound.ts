/** Sonidos cortos tipo videojuego, generados en el navegador (sin archivos). */
let ctx: AudioContext | null = null;
function tone(freq: number, start: number, dur: number) {
  if (!ctx) return;
  const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime + start;
  o.type = "square"; o.frequency.value = freq;
  g.gain.setValueAtTime(0.04, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + dur);
}
export function play(kind: "select" | "next" | "win") {
  try {
    ctx ??= new AudioContext();
    if (kind === "select") tone(660, 0, 0.08);
    else if (kind === "next") { tone(523, 0, 0.09); tone(784, 0.08, 0.12); }
    else [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.11, 0.22));
  } catch { /* sin audio */ }
}
