// Boot and the one loop: input is read every frame, the world advances in
// fixed 1/60 s steps, and the renderer paints what is there. The app moves
// between four screens: title, play, breath and good night.
//
// ?shot=start|play|dim|breath (with &seed=N) stages that scene instead of
// running the loop, paints it twice and sets window.__shotReady.
import { STEP } from './config.js';
import { createRandom } from './random.js';
import { createWorld, EVENT_BREATH_DONE, EVENT_SETTLE } from './world.js';
import { ACTION_CONFIRM, ACTION_CYCLE, ACTION_MUTE, ACTION_PICK1, ACTION_PICK2, ACTION_PICK3, createInput } from './input.js';
import { createAudio } from './audio.js';
import { createRenderer, SCREEN_BREATH, SCREEN_NIGHT, SCREEN_PLAY, SCREEN_TITLE } from './render.js';
import { stageShot } from './shots.js';

const MAX_FRAME = 0.25;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const world = createWorld(createRandom(seed));
const renderer = createRenderer(canvas);
const audio = createAudio();

function runShot(name) {
  const scene = stageShot(name, world);
  let painted = 0;
  function paint() {
    renderer.draw(world.state, scene.screen, world, false, 1.2);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  const input = createInput(canvas);
  let screen = SCREEN_TITLE;
  let dragRing = null;
  let lastDragAngle = null;
  let muted = false;

  function announce(message) {
    status.textContent = message;
  }

  function startSession() {
    world.reset();
    screen = SCREEN_PLAY;
    audio.begin();
    announce('Playing. Turn a ring until its gap meets the moonbeam.');
  }

  function handleActions() {
    const actions = input.takeActions();
    if (actions & ACTION_MUTE) {
      muted = audio.toggleMute();
      announce(muted ? 'Sound off.' : 'Sound on.');
    }
    if (actions & ACTION_CYCLE) {
      world.state.selected = (world.state.selected + 1) % 3;
    }
    if (actions & ACTION_PICK1) world.state.selected = 0;
    if (actions & ACTION_PICK2) world.state.selected = 1;
    if (actions & ACTION_PICK3) world.state.selected = 2;
    if (actions & ACTION_CONFIRM) {
      if (screen === SCREEN_TITLE) startSession();
      else if (screen === SCREEN_NIGHT) startSession();
    }
  }

  function step() {
    // In the breathing cue the world only advances the breath itself.
    if (screen === SCREEN_BREATH) {
      const events = world.step(STEP, 0, 0, null, audio);
      if (events & EVENT_BREATH_DONE) {
        screen = SCREEN_NIGHT;
        announce('Good night. The moon is whole.');
      }
      return;
    }
    if (screen !== SCREEN_PLAY) return;
    // Dragging: which ring the pointer grabbed, and how far it turned.
    const drag = input.drag();
    let dragAngle = 0;
    if (drag) {
      const pointAngle = world.angleAt(drag.x, drag.y);
      if (dragRing === null) {
        dragRing = world.ringAt(drag.x, drag.y);
        lastDragAngle = pointAngle;
      }
      if (dragRing !== null && lastDragAngle !== null) {
        let delta = pointAngle - lastDragAngle;
        if (delta > Math.PI) delta -= Math.PI * 2;
        if (delta < -Math.PI) delta += Math.PI * 2;
        dragAngle = delta;
        lastDragAngle = pointAngle;
      }
    } else {
      dragRing = null;
      lastDragAngle = null;
    }
    const events = world.step(STEP, input.direction(), dragAngle, dragRing, audio);
    if (events & EVENT_SETTLE) {
      const settled = world.state.settled;
      announce(settled === 3 ? 'The moon is whole. Breathe with it.' : `A ring settles. ${settled} of 3 settled — the night deepens.`);
    }
    if (world.state.breath.active && screen === SCREEN_PLAY) {
      screen = SCREEN_BREATH;
      announce('Breathe in… hold… breathe out…');
    }
    if (events & EVENT_BREATH_DONE) {
      screen = SCREEN_NIGHT;
      announce('Good night. The moon is whole.');
    }
  }

  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min((now - last) / 1000, MAX_FRAME);
    last = now;
    handleActions();
    if (screen === SCREEN_PLAY || screen === SCREEN_BREATH) {
      let accumulator = dt;
      while (accumulator >= STEP) {
        step();
        accumulator -= STEP;
        if (screen === SCREEN_NIGHT) break;
      }
    }
    renderer.draw(world.state, screen, world, muted, now / 1000);
  }

  let last = performance.now();

  // A small handle for automated play-testing (and nothing else): the
  // world's state and the current screen, read-only from the outside.
  window.__lullock = {
    world,
    get screen() {
      return screen;
    },
  };

  // Leaving the tab while breathing just lets the breath finish quietly.
  announce('Lullock. Press Space or click to begin the wind-down.');
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
