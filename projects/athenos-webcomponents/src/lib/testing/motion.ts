// Motion probes for specs: an element's computed animation timings as
// numbers. Specs only (not part of the public API).

/** A computed time list (`animation-duration`, `-delay`: "0.12s, 1.6s") in milliseconds. */
export function times(value: string): number[] {
  return value.split(',').map((part) => {
    const t = part.trim();
    return t.endsWith('ms') ? Number(t.slice(0, -2)) : Math.round(Number(t.slice(0, -1)) * 1000);
  });
}
