const KEYMAP = {
  ArrowUp: 'up',
  KeyW: 'up',
  ArrowDown: 'down',
  KeyS: 'down',
  ArrowLeft: 'left',
  KeyA: 'left',
  ArrowRight: 'right',
  KeyD: 'right',
  Space: 'fire',
  KeyJ: 'fire',
  Escape: 'pause',
  KeyP: 'pause',
  Enter: 'confirm',
  NumpadEnter: 'confirm',
};

export class Input {
  constructor() {
    this.down = new Set();
    this.pressed = new Set();
  }

  attach() {
    window.addEventListener('keydown', (e) => {
      const a = KEYMAP[e.code];
      if (!a) return;
      if (e.code.startsWith('Arrow') || e.code === 'Space') e.preventDefault();
      if (e.repeat) {
        this.down.add(a);
        return;
      }
      this.down.add(a);
      this.pressed.add(a);
      if (a === 'fire') this.pressed.add('confirm');
    });
    window.addEventListener('keyup', (e) => {
      const a = KEYMAP[e.code];
      if (!a) return;
      this.down.delete(a);
    });
    window.addEventListener('blur', () => this.down.clear());
  }

  isDown(a) {
    return this.down.has(a);
  }

  justPressed(a) {
    return this.pressed.has(a);
  }

  setVirtual(a, on) {
    if (on) {
      if (!this.down.has(a)) {
        this.pressed.add(a);
        if (a === 'fire') this.pressed.add('confirm');
      }
      this.down.add(a);
    } else {
      this.down.delete(a);
    }
  }

  endFrame() {
    this.pressed.clear();
  }
}
