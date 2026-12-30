/** Round values for a chart axis, from below `lo` to above `hi`. */
export function niceTicks(lo, hi, n = 4) {
  if (lo === hi) { hi = lo + (Math.abs(lo) || 1); }
  const raw = (hi - lo) / n, mag = 10 ** Math.floor(Math.log10(raw)), step = [1, 2, 2.5, 5, 10].find((m) => m * mag >= raw) * mag;
  const out = [];
  for (let v = Math.floor(lo / step) * step; v < hi + step * 0.999; v += step) out.push(Math.abs(v) < step / 1e6 ? 0 : v);
  return out;
}
