// DR-002: supported wrist circumferences in centimeters.
export const wristSizesCm = [13, 14, 15, 16, 17, 18, 19, 20, 21, 22] as const;

export type WristSizeCm = (typeof wristSizesCm)[number];

export function isWristSizeCm(value: number): value is WristSizeCm {
  return wristSizesCm.some((size) => size === value);
}
