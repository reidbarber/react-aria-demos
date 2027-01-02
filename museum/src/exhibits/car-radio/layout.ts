/** Where the controls are in the drawing, for laying the real ones over them. */
export const PRESET = {left: 74, top: 153, width: 24, height: 31, gap: 3} as const;
export const KNOB = {power: 57, volume: 223, y: 168, radius: 10.5} as const;

export const presetX = (index: number) => PRESET.left + index * (PRESET.width + PRESET.gap);
