export class ImpressionGate {
  private pending = new Map<string, ReturnType<typeof setTimeout>>();
  private fired = new Set<string>();

  update(key: string, visible: boolean, emit: () => void, delayMs = 1000): void {
    if (this.fired.has(key) || !visible) {
      this.clearPending(key);
      return;
    }
    if (this.pending.has(key)) return;
    const timer = setTimeout(() => {
      this.pending.delete(key);
      if (this.fired.has(key)) return;
      this.fired.add(key);
      emit();
    }, delayMs);
    this.pending.set(key, timer);
  }

  clearPending(key: string): void {
    const timer = this.pending.get(key);
    if (timer) clearTimeout(timer);
    this.pending.delete(key);
  }

  hasFired(key: string): boolean {
    return this.fired.has(key);
  }
}
