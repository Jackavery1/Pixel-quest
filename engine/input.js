/**
 * @file input.js
 * @description Gestion des entrées clavier et souris via des événements DOM.
 *   Expose isDown, isJustPressed, flush. Appeler bind() une seule fois.
 * @dependencies aucune
 */
export class InputManager {
  constructor() {
    this._keys = new Set();
    this._keysJustPressed = new Set();
    this._keysJustReleased = new Set();
    this._mouse = { x: 0, y: 0, buttons: new Set() };
    this._bound = false;
  }

  bind(target = window) {
    if (this._bound) return;
    this._bound = true;

    target.addEventListener('keydown', e => {
      if (!this._keys.has(e.code)) {
        this._keysJustPressed.add(e.code);
      }
      this._keys.add(e.code);
    });

    target.addEventListener('keyup', e => {
      this._keys.delete(e.code);
      this._keysJustReleased.add(e.code);
    });

    target.addEventListener('mousemove', e => {
      this._mouse.x = e.clientX;
      this._mouse.y = e.clientY;
    });

    target.addEventListener('mousedown', e => {
      this._mouse.buttons.add(e.button);
    });

    target.addEventListener('mouseup', e => {
      this._mouse.buttons.delete(e.button);
    });
  }

  isDown(code) {
    return this._keys.has(code);
  }

  isJustPressed(code) {
    return this._keysJustPressed.has(code);
  }

  isJustReleased(code) {
    return this._keysJustReleased.has(code);
  }

  isMouseDown(button = 0) {
    return this._mouse.buttons.has(button);
  }

  get mouseX() { return this._mouse.x; }
  get mouseY() { return this._mouse.y; }

  flush() {
    this._keysJustPressed.clear();
    this._keysJustReleased.clear();
  }
}
