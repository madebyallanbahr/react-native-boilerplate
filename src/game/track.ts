// One turn per input. The caller owns storage and rendering.
export const route = [2, 1, 3] as const;
export function advance(step: number, pad: number) {
  if (step === route.length) return step;
  return route[step] === pad ? step + 1 : 0;
}
