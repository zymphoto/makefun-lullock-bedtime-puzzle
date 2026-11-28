// Lullock — the Moon Dial. One slow rotating puzzle that dims you to sleep.
// Shared constants: the canvas, the fixed step, the three rings and the breath.
export const STEP = 1 / 60;
export const CANVAS = { width: 960, height: 540 };
export const CENTRE = { x: 480, y: 268 };

// The dial: three concentric rings. Each ring has a glowing gap; turn the ring
// (drag it, or pick it with 1/2/3 and use the arrow keys) until the gap meets
// the moonbeam at the top. A ring settles with a soft chime and stays put.
export const RINGS = [
  { name: 'Star ring', radius: 196, width: 30, gap: 0.62, target: 0, speed: 0.9 },
  { name: 'Moon ring', radius: 142, width: 30, gap: 0.55, target: 0, speed: 0.8 },
  { name: 'Cloud ring', radius: 90, width: 28, gap: 0.5, target: 0, speed: 0.7 },
];
// A ring counts as settled when its gap is this close (radians) to the beam.
export const SETTLE_WINDOW = 0.06;
// How far a drag may turn a ring in one second: slow on purpose, never hurried.
export const MAX_TURN = 0.9;

// The closing breath: three slow breaths, in 4 s, hold 4 s, out 6 s.
export const BREATHS = 3;
export const BREATH_IN = 4;
export const BREATH_HOLD = 4;
export const BREATH_OUT = 6;

// The night deepens as rings settle: 0 is the bright opening, 1 is the dim end.
export const DIM_PER_RING = 1 / 3;
