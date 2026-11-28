// The puzzle's state: three rings, their angles, which have settled, how dim
// the night has grown, and the closing breath. No score, no timer, no fail.
import { BREATH_HOLD, BREATH_IN, BREATH_OUT, BREATHS, CENTRE, MAX_TURN, RINGS, SETTLE_WINDOW } from './config.js';

export const EVENT_SETTLE = 1;
export const EVENT_BREATH_DONE = 2;

const TAU = Math.PI * 2;

function wrapAngle(angle) {
  let a = angle % TAU;
  if (a > Math.PI) a -= TAU;
  if (a < -Math.PI) a += TAU;
  return a;
}

export function createWorld(random) {
  const state = {
    rings: [],
    selected: 0,
    settled: 0,
    dim: 0,
    breath: { active: false, index: 0, phase: 'in', t: 0 },
    done: false,
    stars: [],
  };

  function freshStars() {
    state.stars = [];
    for (let i = 0; i < 90; i += 1) {
      state.stars.push({
        x: random.range(20, 940),
        y: random.range(16, 524),
        r: random.range(0.6, 1.9),
        twinkle: random.range(0, TAU),
        speed: random.range(0.2, 0.7),
      });
    }
  }

  function reset() {
    state.rings = RINGS.map((ring) => {
      // Start each ring a good way from the beam, so there is turning to do,
      // but never so far that it feels like a chore.
      let angle = random.range(0.9, 2.6) * (random.next() < 0.5 ? -1 : 1);
      return { ...ring, angle, locked: false, glow: 0, velocity: 0 };
    });
    state.selected = 0;
    state.settled = 0;
    state.dim = 0;
    state.breath = { active: false, index: 0, phase: 'in', t: 0 };
    state.done = false;
    freshStars();
  }

  reset();

  // How close the night is to fully dim: settled rings count most, and a
  // ring turned near its beam counts a little, so the dimming builds smoothly.
  function computeDim() {
    let total = 0;
    for (const ring of state.rings) {
      if (ring.locked) total += 1;
      else total += Math.max(0, 1 - Math.abs(wrapAngle(ring.angle)) / Math.PI) * 0.45;
    }
    return Math.min(1, total / state.rings.length);
  }

  function stepBreath(dt) {
    const b = state.breath;
    b.t += dt;
    const length = b.phase === 'in' ? BREATH_IN : b.phase === 'hold' ? BREATH_HOLD : BREATH_OUT;
    if (b.t >= length) {
      b.t = 0;
      if (b.phase === 'in') b.phase = 'hold';
      else if (b.phase === 'hold') b.phase = 'out';
      else {
        b.phase = 'in';
        b.index += 1;
        if (b.index >= BREATHS) {
          state.breath.active = false;
          state.done = true;
          return EVENT_BREATH_DONE;
        }
      }
    }
    return 0;
  }

  return {
    state,
    reset,
    wrapAngle,
    // Turn the selected ring by `direction` (-1, 0, 1) for one step, and turn
    // a dragged ring by `dragAngle` radians (capped, so it stays gentle).
    // `audio` is the lullaby (its chime plays when a ring settles).
    step(dt, direction, dragAngle, dragRing, audio) {
      let events = 0;
      if (state.breath.active) return stepBreath(dt);
      if (state.done) return 0;

      // Keyboard turning: slow, capped, with a little ease.
      if (direction !== 0 && !state.rings[state.selected].locked) {
        const ring = state.rings[state.selected];
        ring.velocity = direction * RINGS[state.selected].speed * 0.55;
        ring.angle = wrapAngle(ring.angle + ring.velocity * dt);
      } else if (dragAngle === 0 || dragRing === null) {
        for (const ring of state.rings) ring.velocity *= 0.86;
      }

      // Drag turning: the pointer's angle around the dial, capped per step.
      if (dragRing !== null && dragAngle !== 0) {
        const ring = state.rings[dragRing];
        if (!ring.locked) {
          const capped = Math.max(-MAX_TURN * dt, Math.min(MAX_TURN * dt, dragAngle));
          ring.angle = wrapAngle(ring.angle + capped);
          ring.velocity = capped / dt;
        }
      }

      // A ring whose gap has reached the beam settles: snap, glow, chime.
      for (let i = 0; i < state.rings.length; i += 1) {
        const ring = state.rings[i];
        if (!ring.locked && Math.abs(wrapAngle(ring.angle)) <= SETTLE_WINDOW) {
          ring.locked = true;
          ring.angle = 0;
          ring.glow = 1;
          state.settled += 1;
          events |= EVENT_SETTLE;
          if (audio) audio.chime(i);
        }
        if (ring.glow > 0) ring.glow = Math.max(0, ring.glow - dt * 0.25);
      }

      state.dim = computeDim();
      if (audio) audio.setDim(state.dim);

      if (state.settled === state.rings.length) {
        state.breath.active = true;
        state.breath.index = 0;
        state.breath.phase = 'in';
        state.breath.t = 0;
      }
      return events;
    },
    // The moon's radius in the breathing cue: it swells as you breathe in,
    // holds, and shrinks as you breathe out.
    breathRadius() {
      const b = state.breath;
      const base = 74;
      if (!b.active) return base;
      if (b.phase === 'in') return base + 34 * (b.t / BREATH_IN);
      if (b.phase === 'hold') return base + 34;
      return base + 34 * (1 - b.t / BREATH_OUT);
    },
    breathLabel() {
      const b = state.breath;
      if (b.phase === 'in') return 'Breathe in…';
      if (b.phase === 'hold') return 'Hold, softly…';
      return 'Breathe out…';
    },
    // Which ring the pointer is over (by distance from the dial's centre),
    // or null when the pointer is not on a ring.
    ringAt(x, y) {
      const dx = x - CENTRE.x;
      const dy = y - CENTRE.y;
      const dist = Math.hypot(dx, dy);
      let best = null;
      let bestGap = Infinity;
      for (let i = 0; i < state.rings.length; i += 1) {
        const gap = Math.abs(dist - state.rings[i].radius);
        if (gap < state.rings[i].width / 2 + 8 && gap < bestGap) {
          best = i;
          bestGap = gap;
        }
      }
      return best;
    },
    angleAt(x, y) {
      return Math.atan2(y - CENTRE.y, x - CENTRE.x) + Math.PI / 2;
    },
  };
}
