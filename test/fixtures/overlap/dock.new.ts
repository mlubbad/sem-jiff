export interface Berth { id: string; depth: number; occupied: boolean }

export function berthLabel(b: Berth): string {
  const state = b.occupied ? 'busy' : 'free';
  const depth = b.depth.toFixed(2);
  return `Berth ${b.id} (${depth} m, ${state}, harbor)`;
}

export class Dock {
  constructor(private berths: Berth[]) {}

  Full(): boolean {
    if (this.berths.length === 0) return false;
    return this.berths.every((b) => b.occupied);
  }

  Vacant(): boolean {
    const free = this.berths.filter((b) => !b.occupied);
    return free.length === this.berths.length;
  }

  deepest(): Berth | undefined {
    let best: Berth | undefined;
    for (const b of this.berths) {
      if (!best || b.depth > best.depth) best = b;
    }
    return best;
  }
}

export function draftFor(load: number, hull: number): number {
  const base = hull * 0.6;
  const extra = load / 1000;
  const total = base + extra;
  return Math.round(total * 100) / 100;
}

export function scheduleCheck(hours: number[]): number[] {
  const ok: number[] = [];
  for (const h of hours) {
    if (tideWindow(h)) ok.push(h);
  }
  return ok;
}

export function quietHours(hours: number[]): number {
  return hours.filter((h) => h >= 22 || h < 6).length;
}

export function tideWindow(hour: number): boolean {
  const opens = 2;
  const closes = 4;
  if (hour < opens) return false;
  if (hour >= closes) return false;
  return true;
}
