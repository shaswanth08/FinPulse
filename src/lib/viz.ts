/**
 * Chart tokens.
 *
 * Charts are written against these roles rather than raw hex so the palette
 * swaps in one place. Slots are assigned in fixed order and never cycled —
 * the ordering is what keeps adjacent series distinguishable.
 *
 * Validated against the white card surface:
 *   lightness band and chroma floor pass on all eight slots
 *   worst adjacent pair, colour-vision-deficiency simulated: ΔE 10.7
 *   worst adjacent pair, normal vision: ΔE 20.8
 *   slots 5 and 7 fall below 3:1 contrast, so every chart ships a legend,
 *   a tooltip and a table view rather than relying on hue alone.
 */
export const SERIES_HEX = [
  '#6C3EF4', // purple  — revenue, primary series
  '#0D9488', // teal    — expenses, secondary series
  '#EB6834', // orange  — credit
  '#2A78D6', // blue    — loans
  '#E87BA4', // magenta — inventory
  '#008300', // green   — profit
  '#EDA100', // yellow
  '#E34948', // red
] as const

/** Reserved for state. Never reused as a series colour. */
export const STATUS_HEX = {
  good: '#0CA30C',
  warning: '#FAB219',
  serious: '#EC835A',
  critical: '#D03B3B',
} as const

/** Single-hue ramp for magnitude encoding — heatmap cells, intensity fills. */
const SEQUENTIAL = [
  '#EFE9FF',
  '#DCCFFF',
  '#C0AAFF',
  '#A484FF',
  '#8A62FA',
  '#6C3EF4',
  '#5326CE',
] as const

/** Maps a 0–1 magnitude onto the sequential ramp. */
export function sequentialStep(magnitude: number) {
  const index = Math.round(Math.min(1, Math.max(0, magnitude)) * (SEQUENTIAL.length - 1))
  return SEQUENTIAL[index]
}
