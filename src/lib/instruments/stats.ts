/** Two-sided 95% multiplier. */
export const Z95 = 1.96;

/** Standard normal cumulative distribution. Abramowitz & Stegun 7.1.26, error below 1.5e-7. */
export function normalCdf(z: number): number {
  const x = Math.abs(z) / Math.SQRT2;
  const t = 1 / (1 + 0.3275911 * x);
  const poly =
    t *
    (0.254829592 +
      t * (-0.284496736 + t * (1.421413741 + t * (-1.453152027 + t * 1.061405429))));
  const erf = 1 - poly * Math.exp(-x * x);
  return z >= 0 ? (1 + erf) / 2 : (1 - erf) / 2;
}

/** Standard error of measurement: how far one score tends to sit from the "true" score. */
export function standardError(sd: number, reliability: number): number {
  return sd * Math.sqrt(1 - reliability);
}

export function clamp(value: number, low: number, high: number): number {
  return Math.min(high, Math.max(low, value));
}

export interface SampleSummary {
  n: number;
  mean: number;
  sd: number;
}

/** Combine sample summaries into the mean and SD of all people taken together. */
export function poolSamples(samples: SampleSummary[]): SampleSummary {
  const n = samples.reduce((sum, s) => sum + s.n, 0);
  const mean = samples.reduce((sum, s) => sum + s.n * s.mean, 0) / n;
  const within = samples.reduce((sum, s) => sum + (s.n - 1) * s.sd ** 2, 0);
  const between = samples.reduce((sum, s) => sum + s.n * (s.mean - mean) ** 2, 0);
  return { n, mean, sd: Math.sqrt((within + between) / (n - 1)) };
}
