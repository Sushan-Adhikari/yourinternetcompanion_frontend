let audio: AudioContext | undefined;
/** A short, quiet note for a like or a sent message. Off unless the person turns sounds on. */
export function ping() {
  try {
    audio ??= new AudioContext();
    const o = audio.createOscillator(), g = audio.createGain(), t = audio.currentTime;
    o.frequency.setValueAtTime(660, t); o.frequency.setValueAtTime(880, t + 0.06);
    g.gain.setValueAtTime(0.08, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.25);
    o.connect(g).connect(audio.destination); o.start(t); o.stop(t + 0.26);
  } catch { /* no sound on this device */ }
}
