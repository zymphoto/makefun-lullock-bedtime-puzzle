// The screenshot scenes behind ?shot=start|play|dim|breath. Each one sets the
// rings to a fixed, real position — a fresh world at its start, one ring
// settled, two rings settled, and the closing breathing cue — so the frame is
// what a real session looks like at that point, and the same seed always
// gives the same frame.
import { SCREEN_BREATH, SCREEN_NIGHT, SCREEN_PLAY, SCREEN_TITLE } from './render.js';

// Ring angles (radians from the beam) for each staged scene.
const SCENES = {
  start: { angles: [1.9, -2.3, 1.4], settled: [], screen: SCREEN_TITLE },
  play: { angles: [0, 0.5, -1.8], settled: [0], screen: SCREEN_PLAY },
  dim: { angles: [0, 0, 0.9], settled: [0, 1], screen: SCREEN_PLAY },
  breath: { angles: [0, 0, 0], settled: [0, 1, 2], screen: SCREEN_BREATH },
};

/** Set `world` to the named scene and return the screen to draw over it. */
export function stageShot(name, world) {
  const scene = SCENES[name] ?? SCENES.start;
  world.reset();
  const state = world.state;
  for (let i = 0; i < state.rings.length; i += 1) {
    state.rings[i].angle = scene.angles[i];
    state.rings[i].locked = scene.settled.includes(i);
    state.rings[i].glow = state.rings[i].locked ? 0.6 : 0;
  }
  state.settled = scene.settled.length;
  // The dimming follows the settled rings, as in a real session.
  let dim = 0;
  for (const ring of state.rings) {
    dim += ring.locked ? 1 : Math.max(0, 1 - Math.abs(world.wrapAngle(ring.angle)) / Math.PI) * 0.45;
  }
  state.dim = Math.min(1, dim / state.rings.length);
  if (name === 'breath') {
    state.breath.active = true;
    state.breath.index = 0;
    state.breath.phase = 'in';
    state.breath.t = 2.2;
    state.dim = 1;
  }
  return { screen: scene.screen };
}

export { SCREEN_NIGHT };
