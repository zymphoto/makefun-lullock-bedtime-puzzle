// Pointer and keyboard input for the dial. Dragging a ring turns it; the
// arrow keys turn the selected ring (1/2/3 pick one, Tab cycles). Space or
// Enter confirms on the title and good-night screens. M toggles sound.
export const ACTION_CONFIRM = 1;
export const ACTION_MUTE = 2;
export const ACTION_CYCLE = 4;
export const ACTION_PICK1 = 8;
export const ACTION_PICK2 = 16;
export const ACTION_PICK3 = 32;

export function createInput(canvas) {
  let actions = 0;
  let keys = 0; // -1 left, +1 right, held
  let drag = null; // { ring, lastAngle } while a ring is being turned
  let pointer = { x: 0, y: 0, down: false };

  function canvasPoint(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: (event.clientX - rect.left) * (canvas.width / rect.width),
      y: (event.clientY - rect.top) * (canvas.height / rect.height),
    };
  }

  canvas.addEventListener('pointerdown', (event) => {
    canvas.setPointerCapture(event.pointerId);
    pointer = { ...canvasPoint(event), down: true };
    drag = { x: pointer.x, y: pointer.y, lastAngle: null, moved: false };
  });
  canvas.addEventListener('pointermove', (event) => {
    const point = canvasPoint(event);
    pointer = { ...point, down: pointer.down };
    if (drag) {
      drag.x = point.x;
      drag.y = point.y;
      drag.moved = true;
    }
  });
  function endPointer() {
    const wasDrag = drag && drag.moved;
    drag = null;
    pointer.down = false;
    // A tap (no drag) on the title or good-night screen confirms.
    if (!wasDrag) actions |= ACTION_CONFIRM;
  }
  canvas.addEventListener('pointerup', endPointer);
  canvas.addEventListener('pointercancel', endPointer);

  window.addEventListener('keydown', (event) => {
    if (event.repeat) return;
    if (event.key === ' ' || event.key === 'Enter') {
      actions |= ACTION_CONFIRM;
      event.preventDefault();
    } else if (event.key === 'ArrowLeft') keys = -1;
    else if (event.key === 'ArrowRight') keys = 1;
    else if (event.key === 'm' || event.key === 'M') actions |= ACTION_MUTE;
    else if (event.key === 'Tab') {
      actions |= ACTION_CYCLE;
      event.preventDefault();
    } else if (event.key === '1') actions |= ACTION_PICK1;
    else if (event.key === '2') actions |= ACTION_PICK2;
    else if (event.key === '3') actions |= ACTION_PICK3;
  });
  window.addEventListener('keyup', (event) => {
    if ((event.key === 'ArrowLeft' && keys === -1) || (event.key === 'ArrowRight' && keys === 1)) keys = 0;
  });

  return {
    takeActions() {
      const taken = actions;
      actions = 0;
      return taken;
    },
    direction() {
      return keys;
    },
    // The current drag, if any: { x, y } in canvas coordinates.
    drag() {
      return drag;
    },
    pointer() {
      return pointer;
    },
  };
}
