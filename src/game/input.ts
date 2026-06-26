const MOVEMENT_KEYS = new Set([
  "w",
  "a",
  "s",
  "d",
  "arrowup",
  "arrowdown",
  "arrowleft",
  "arrowright",
]);

export class Input {
  private readonly held = new Set<string>();

  constructor() {
    window.addEventListener("keydown", (e) => {
      const key = e.key.toLowerCase();
      if (MOVEMENT_KEYS.has(key)) {
        e.preventDefault();
        this.held.add(key);
      }
    });

    window.addEventListener("keyup", (e) => {
      this.held.delete(e.key.toLowerCase());
    });

    window.addEventListener("blur", () => {
      this.held.clear();
    });
  }

  isHeld(key: string): boolean {
    return this.held.has(key.toLowerCase());
  }
}
