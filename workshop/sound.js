let ctx,
  master,
  last = -1,
  voices = new Set(),
  enabled = true,
  feedback = true;
export function preferences(on, touch) {
  enabled = on;
  feedback = touch;
  if (master) master.gain.value = on ? 0.22 : 0;
}
export function unlock() {
  try {
    if (!ctx) {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
      master = ctx.createGain();
      master.gain.value = enabled ? 0.22 : 0;
      master.connect(ctx.destination);
    }
    if (ctx.state === "suspended") ctx.resume().catch(() => {});
  } catch {}
}
export function quiet() {
  for (const source of voices) {
    try {
      source.stop();
    } catch {}
  }
  voices.clear();
}
export function note(kind, step = 0) {
  const now = performance.now(),
    soft = kind === "swish" || kind === "paper";
  if (now - last < (soft ? 85 : 32)) return;
  last = now;
  if (feedback && !soft && navigator.vibrate)
    navigator.vibrate(kind === "dull" ? 10 : 4);
  if (!ctx || !enabled || ctx.state !== "running" || voices.size > 8) return;
  const t = ctx.currentTime,
    short = kind === "wood" || kind === "click" || kind === "dull",
    dur = soft ? 0.11 : short ? 0.1 : 0.48,
    f =
      ({ wood: 310, click: 670, dull: 145, bell: 780, glass: 940, win: 1050 }[
        kind
      ] || 450) * Math.pow(2, Math.max(0, step % 8) / 12);
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.001, t);
  gain.gain.exponentialRampToValueAtTime(soft ? 0.12 : 0.48, t + 0.006);
  gain.gain.exponentialRampToValueAtTime(0.001, t + dur);
  gain.connect(master);
  let sources = [];
  if (soft) {
    let buf = ctx.createBuffer(
        1,
        Math.ceil(ctx.sampleRate * dur),
        ctx.sampleRate,
      ),
      a = buf.getChannelData(0);
    for (let i = 0; i < a.length; i++)
      a[i] =
        (Math.random() * 2 - 1) *
        (kind === "paper" ? 0.5 + 0.5 * Math.sin(i * 0.07) : 1);
    let src = ctx.createBufferSource(),
      flt = ctx.createBiquadFilter();
    src.buffer = buf;
    flt.type = "bandpass";
    flt.frequency.value = kind === "paper" ? 2300 : 1150;
    src.connect(flt);
    flt.connect(gain);
    sources = [src];
  } else {
    for (const ratio of short ? [1] : [1, 2.39]) {
      let s = ctx.createOscillator();
      s.type = short ? "triangle" : "sine";
      s.frequency.setValueAtTime(f * ratio, t);
      s.frequency.exponentialRampToValueAtTime(
        f * ratio * (short ? 0.48 : 0.997),
        t + dur,
      );
      s.connect(gain);
      sources.push(s);
    }
  }
  for (let s of sources) {
    voices.add(s);
    s.onended = () => {
      voices.delete(s);
      s.disconnect();
      if (!sources.some((a) => voices.has(a))) gain.disconnect();
    };
    s.start(t);
    s.stop(t + dur + 0.01);
  }
}
