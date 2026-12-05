let context = null,
  last = -1,
  voice = null,
  enabled = true,
  haptic = true;
export function prefs(sound, vibrate) {
  enabled = sound;
  haptic = vibrate;
  if (!enabled) quiet();
}
export function unlock() {
  if (!enabled) return;
  try {
    const C = window.AudioContext || window.webkitAudioContext;
    if (!C) return;
    context ??= new C();
    if (context.state === "suspended") context.resume().catch(() => {});
  } catch {}
}
export function quiet() {
  if (voice) {
    const { osc, gain } = voice;
    gain.disconnect();
    try {
      osc.stop();
    } catch {}
    voice = null;
  }
}
export function fx(kind, step = 0) {
  const now = performance.now();
  if (now - last < (kind === "swish" ? 85 : 54)) return;
  last = now;
  if (haptic && typeof navigator.vibrate === "function")
    navigator.vibrate(kind === "swish" ? 3 : 7);
  if (!enabled || !context || context.state !== "running") return;
  quiet();
  const osc = context.createOscillator(),
    gain = context.createGain(),
    t = context.currentTime;
  const f =
      ({
        wood: 310,
        pop: 460,
        swish: 145,
        click: 660,
        bell: 590,
        cream: 250,
        win: 740,
      }[kind] || 370) *
      2 ** ((step % 9) / 12),
    duration = kind === "bell" || kind === "win" ? 0.23 : 0.085;
  osc.type = kind === "swish" ? "triangle" : "sine";
  osc.frequency.setValueAtTime(f, t);
  osc.frequency.exponentialRampToValueAtTime(
    f * (kind === "bell" ? 1.5 : 0.52),
    t + duration,
  );
  gain.gain.setValueAtTime(0.001, t);
  gain.gain.exponentialRampToValueAtTime(
    kind === "swish" ? 0.028 : 0.12,
    t + 0.005,
  );
  gain.gain.exponentialRampToValueAtTime(0.001, t + duration);
  osc.connect(gain);
  gain.connect(context.destination);
  voice = { osc, gain };
  osc.onended = () => {
    gain.disconnect();
    osc.disconnect();
    if (voice?.osc === osc) voice = null;
  };
  osc.start(t);
  osc.stop(t + duration + 0.004);
}
