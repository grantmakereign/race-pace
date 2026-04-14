export interface InputState {
  left: boolean;
  right: boolean;
  accel: boolean;
  brake: boolean;
}

export class Input {
  state: InputState = { left: false, right: false, accel: false, brake: false };
  private onKeyDown = (e: KeyboardEvent) => this.set(e, true);
  private onKeyUp = (e: KeyboardEvent) => this.set(e, false);

  private set(e: KeyboardEvent, down: boolean) {
    switch (e.key) {
      case 'ArrowLeft':
      case 'a':
      case 'A':
        this.state.left = down;
        e.preventDefault();
        break;
      case 'ArrowRight':
      case 'd':
      case 'D':
        this.state.right = down;
        e.preventDefault();
        break;
      case 'ArrowUp':
      case 'w':
      case 'W':
        this.state.accel = down;
        e.preventDefault();
        break;
      case 'ArrowDown':
      case 's':
      case 'S':
        this.state.brake = down;
        e.preventDefault();
        break;
    }
  }

  attach() {
    window.addEventListener('keydown', this.onKeyDown);
    window.addEventListener('keyup', this.onKeyUp);
  }

  detach() {
    window.removeEventListener('keydown', this.onKeyDown);
    window.removeEventListener('keyup', this.onKeyUp);
    this.state.left = this.state.right = this.state.accel = this.state.brake = false;
  }
}
