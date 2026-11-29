// The painter: the night sky, the moon dial, the dimming, the breathing moon
// and the four screens — title, play, breath, good night. Everything is drawn
// in code; there are no image files.
import { BREATHS, CANVAS, CENTRE, RINGS } from './config.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_BREATH = 'breath';
export const SCREEN_NIGHT = 'night';

const TAU = Math.PI * 2;

function lerp(a, b, t) {
  return a + (b - a) * t;
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');

  function sky(dim) {
    const g = ctx.createLinearGradient(0, 0, 0, CANVAS.height);
    g.addColorStop(0, dim < 0.5 ? `rgb(${Math.round(lerp(46, 12, dim))}, ${Math.round(lerp(54, 17, dim))}, ${Math.round(lerp(96, 38, dim))})` : `rgb(${Math.round(lerp(29, 12, (dim - 0.5) * 2))}, ${Math.round(lerp(35, 17, (dim - 0.5) * 2))}, ${Math.round(lerp(67, 38, (dim - 0.5) * 2))})`);
    g.addColorStop(1, `rgb(${Math.round(lerp(26, 5, dim))}, ${Math.round(lerp(33, 7, dim))}, ${Math.round(lerp(64, 15, dim))})`);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, CANVAS.width, CANVAS.height);
  }

  function stars(state, time) {
    for (const star of state.stars) {
      const alpha = (0.2 + 0.75 * state.dim) * (0.7 + 0.3 * Math.sin(time * star.speed + star.twinkle));
      ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
      ctx.fillStyle = '#e8ecff';
      ctx.beginPath();
      ctx.arc(star.x, star.y, star.r, 0, TAU);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  function moonbeam(dim) {
    const g = ctx.createLinearGradient(CENTRE.x, 0, CENTRE.x, CENTRE.y - 60);
    g.addColorStop(0, `rgba(240, 230, 180, ${0.34 + 0.2 * dim})`);
    g.addColorStop(1, 'rgba(240, 230, 180, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(CENTRE.x - 14, 0);
    ctx.lineTo(CENTRE.x + 14, 0);
    ctx.lineTo(CENTRE.x + 44, CENTRE.y - 60);
    ctx.lineTo(CENTRE.x - 44, CENTRE.y - 60);
    ctx.closePath();
    ctx.fill();
    // The beam's marker: a small crescent at the top of the dial.
    ctx.fillStyle = '#f5e9b8';
    ctx.beginPath();
    ctx.arc(CENTRE.x, CENTRE.y - RINGS[0].radius - 26, 9, 0, TAU);
    ctx.fill();
    ctx.fillStyle = 'rgba(10, 14, 36, 0.85)';
    ctx.beginPath();
    ctx.arc(CENTRE.x + 4, CENTRE.y - RINGS[0].radius - 28, 8, 0, TAU);
    ctx.fill();
  }

  function ringTrack(ring, state, index) {
    const locked = ring.locked;
    const selected = state.selected === index && !locked;
    // The track the ring turns on.
    ctx.strokeStyle = selected ? 'rgba(200, 210, 255, 0.30)' : 'rgba(200, 210, 255, 0.14)';
    ctx.lineWidth = ring.width + 10;
    ctx.beginPath();
    ctx.arc(CENTRE.x, CENTRE.y, ring.radius, 0, TAU);
    ctx.stroke();
    // The ring itself: an arc with one glowing gap, turned by ring.angle.
    // Angle 0 puts the gap at the top, under the moonbeam.
    const gapStart = ring.angle - Math.PI / 2 - ring.gap / 2;
    ctx.strokeStyle = locked ? '#e9c46a' : (selected ? '#cdd7ff' : '#9aa7d8');
    ctx.lineWidth = ring.width;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(CENTRE.x, CENTRE.y, ring.radius, gapStart + ring.gap, gapStart + TAU - 0.001);
    ctx.stroke();
    // Little stars set into the ring, so the turn is visible.
    const dots = 7;
    for (let i = 0; i < dots; i += 1) {
      // Skip the dots that fall inside the gap, so the gap stays visible.
      const around = (i / dots) * TAU;
      const fromGap = Math.min(around, TAU - around);
      if (fromGap < ring.gap / 2 + 0.12) continue;
      const a = ring.angle - Math.PI / 2 + around;
      const x = CENTRE.x + Math.cos(a) * ring.radius;
      const y = CENTRE.y + Math.sin(a) * ring.radius;
      ctx.fillStyle = locked ? 'rgba(233, 196, 106, 0.9)' : 'rgba(230, 236, 255, 0.55)';
      ctx.beginPath();
      ctx.arc(x, y, i % 2 === 0 ? 2.4 : 1.6, 0, TAU);
      ctx.fill();
    }
    // A settled ring keeps a soft halo.
    if (ring.glow > 0 || locked) {
      ctx.strokeStyle = `rgba(233, 196, 106, ${locked ? 0.35 : ring.glow * 0.4})`;
      ctx.lineWidth = ring.width + 14;
      ctx.beginPath();
      ctx.arc(CENTRE.x, CENTRE.y, ring.radius, 0, TAU);
      ctx.stroke();
    }
  }

  function centreMoon(state) {
    const fullness = state.settled / 3;
    const r = 52;
    const g = ctx.createRadialGradient(CENTRE.x, CENTRE.y, 4, CENTRE.x, CENTRE.y, r + 26);
    g.addColorStop(0, `rgba(245, 233, 184, ${0.5 + 0.3 * fullness})`);
    g.addColorStop(1, 'rgba(245, 233, 184, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(CENTRE.x, CENTRE.y, r + 26, 0, TAU);
    ctx.fill();
    // The moon: a crescent that fills as the rings settle.
    ctx.fillStyle = '#f5e9b8';
    ctx.beginPath();
    ctx.arc(CENTRE.x, CENTRE.y, r, 0, TAU);
    ctx.fill();
    if (fullness < 1) {
      ctx.fillStyle = `rgba(16, 22, 48, ${0.9 - 0.35 * fullness})`;
      const cut = r * (1 - fullness) * 1.15;
      ctx.beginPath();
      ctx.arc(CENTRE.x + cut * 0.7, CENTRE.y - cut * 0.25, r * 0.96, 0, TAU);
      ctx.fill();
    }
  }

  function hud(state, muted) {
    ctx.textAlign = 'left';
    ctx.fillStyle = 'rgba(232, 236, 255, 0.85)';
    ctx.font = '600 17px Georgia, serif';
    ctx.fillText('Lullock', 28, 36);
    ctx.font = '13px Georgia, serif';
    ctx.fillStyle = 'rgba(232, 236, 255, 0.55)';
    ctx.fillText('the bedtime puzzle', 28, 56);
    // Three dots: one per ring, gold when settled.
    for (let i = 0; i < 3; i += 1) {
      ctx.fillStyle = state.rings[i] && state.rings[i].locked ? '#e9c46a' : 'rgba(232, 236, 255, 0.3)';
      ctx.beginPath();
      ctx.arc(900 - i * 26, 32, 6, 0, TAU);
      ctx.fill();
    }
    ctx.textAlign = 'right';
    ctx.fillStyle = 'rgba(232, 236, 255, 0.55)';
    ctx.font = '13px Georgia, serif';
    ctx.fillText(muted ? 'sound off · M' : 'sound on · M', 932, 56);
    ctx.textAlign = 'center';
  }

  function hint(text) {
    ctx.fillStyle = 'rgba(232, 236, 255, 0.6)';
    ctx.font = '14px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(text, CANVAS.width / 2, CANVAS.height - 26);
  }

  function button(label, y) {
    const w = 250;
    const x = CANVAS.width / 2 - w / 2;
    ctx.fillStyle = 'rgba(233, 196, 106, 0.16)';
    ctx.strokeStyle = 'rgba(233, 196, 106, 0.75)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(x, y, w, 46, 23);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#f5e9b8';
    ctx.font = '17px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(label, CANVAS.width / 2, y + 29);
  }

  function titleScreen(state) {
    ctx.fillStyle = 'rgba(8, 11, 28, 0.42)';
    ctx.fillRect(0, 0, CANVAS.width, CANVAS.height);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#f2ead0';
    ctx.font = '600 54px Georgia, serif';
    ctx.fillText('Lullock', CANVAS.width / 2, 118);
    ctx.fillStyle = 'rgba(232, 236, 255, 0.8)';
    ctx.font = 'italic 19px Georgia, serif';
    ctx.fillText('the bedtime puzzle that dims you to sleep', CANVAS.width / 2, 152);
    ctx.font = '15px Georgia, serif';
    ctx.fillStyle = 'rgba(232, 236, 255, 0.72)';
    ctx.fillText('Turn the three rings until each gap meets the moonbeam.', CANVAS.width / 2, 196);
    ctx.fillText('As the rings settle, the night deepens and the lullaby quiets.', CANVAS.width / 2, 220);
    ctx.fillText('When the moon is whole, breathe with it — then sleep.', CANVAS.width / 2, 244);
    button('Begin the wind-down', 300);
    ctx.font = '13px Georgia, serif';
    ctx.fillStyle = 'rgba(232, 236, 255, 0.5)';
    ctx.fillText('Drag a ring, or pick one with 1 · 2 · 3 and turn it with ← →', CANVAS.width / 2, 396);
    ctx.fillText('No score. No timer. Nothing to fail.', CANVAS.width / 2, 418);
  }

  function breathScreen(state, world) {
    const radius = world.breathRadius();
    ctx.fillStyle = 'rgba(5, 7, 15, 0.55)';
    ctx.fillRect(0, 0, CANVAS.width, CANVAS.height);
    const g = ctx.createRadialGradient(CENTRE.x, CENTRE.y, 4, CENTRE.x, CENTRE.y, radius + 40);
    g.addColorStop(0, 'rgba(245, 233, 184, 0.55)');
    g.addColorStop(1, 'rgba(245, 233, 184, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(CENTRE.x, CENTRE.y, radius + 40, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#f5e9b8';
    ctx.beginPath();
    ctx.arc(CENTRE.x, CENTRE.y, radius, 0, TAU);
    ctx.fill();
    ctx.textAlign = 'center';
    ctx.fillStyle = '#f2ead0';
    ctx.font = '600 30px Georgia, serif';
    ctx.fillText(world.breathLabel(), CANVAS.width / 2, 92);
    ctx.fillStyle = 'rgba(232, 236, 255, 0.75)';
    ctx.font = '16px Georgia, serif';
    const b = state.breath;
    ctx.fillText(`Breath ${Math.min(b.index + 1, BREATHS)} of ${BREATHS}`, CANVAS.width / 2, 128);
    ctx.font = '14px Georgia, serif';
    ctx.fillStyle = 'rgba(232, 236, 255, 0.55)';
    ctx.fillText('Follow the moon: in as it grows, out as it shrinks.', CANVAS.width / 2, CANVAS.height - 26);
  }

  function nightScreen() {
    ctx.fillStyle = 'rgba(5, 7, 15, 0.72)';
    ctx.fillRect(0, 0, CANVAS.width, CANVAS.height);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#f2ead0';
    ctx.font = '600 44px Georgia, serif';
    ctx.fillText('Good night.', CANVAS.width / 2, 200);
    ctx.fillStyle = 'rgba(232, 236, 255, 0.78)';
    ctx.font = 'italic 18px Georgia, serif';
    ctx.fillText('The moon is whole, the room is quiet, the day is done.', CANVAS.width / 2, 240);
    button('Begin again, softly', 300);
    ctx.font = '13px Georgia, serif';
    ctx.fillStyle = 'rgba(232, 236, 255, 0.5)';
    ctx.fillText('Or just close your eyes. Lullock will keep the light low.', CANVAS.width / 2, 396);
  }

  return {
    draw(state, screen, world, muted, time) {
      const dim = screen === SCREEN_BREATH || screen === SCREEN_NIGHT ? 1 : state.dim;
      sky(dim);
      stars(state, time);
      moonbeam(dim);
      for (let i = 0; i < state.rings.length; i += 1) ringTrack(state.rings[i], state, i);
      centreMoon(state);
      hud(state, muted);
      if (screen === SCREEN_TITLE) {
        titleScreen(state);
      } else if (screen === SCREEN_PLAY) {
        const ring = state.rings[state.selected];
        const remaining = 3 - state.settled;
        hint(ring && !ring.locked ? `Turning the ${ring.name.toLowerCase()} — drag it, or use ← →` : `${remaining} more ring${remaining === 1 ? '' : 's'} to settle…`);
      } else if (screen === SCREEN_BREATH) {
        breathScreen(state, world);
      } else if (screen === SCREEN_NIGHT) {
        nightScreen();
      }
    },
  };
}
