// Motion probes for specs: what an element's CSS animations paint at a given
// moment, read by holding them there (no waiting, so a busy machine cannot
// make a spec flaky), and the computed timings as numbers. Specs only (not
// part of the public API).

/** The element's computed opacity with each of its CSS animations held at `ms`. */
export function opacityAt(el: Element, ms: number): number {
  for (const animation of el.getAnimations()) {
    animation.pause();
    animation.currentTime = ms;
  }
  return Number(getComputedStyle(el).opacity);
}

/** A computed time list (`animation-duration`, `-delay`: "0.12s, 1.6s") in milliseconds. */
export function times(value: string): number[] {
  return value.split(',').map((part) => {
    const t = part.trim();
    return t.endsWith('ms') ? Number(t.slice(0, -2)) : Math.round(Number(t.slice(0, -1)) * 1000);
  });
}

/**
 * The opacity of every frame the element paints while its first CSS
 * animation's clock is below `untilMs`, played in real time. The clock is
 * the animation's own, so a slow frame only means fewer samples.
 */
export function framesUntil(el: Element, untilMs: number): Promise<number[]> {
  const [clock] = el.getAnimations();
  const seen: number[] = [];
  return new Promise((done) => {
    const tick = () => {
      // No animation: nothing to sample. Not started yet: its clock is 0.
      const t = clock ? Number(clock.currentTime ?? 0) : untilMs;
      if (t >= untilMs) return done(seen);
      seen.push(Number(getComputedStyle(el).opacity));
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  });
}
