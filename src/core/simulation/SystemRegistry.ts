import type { System, SystemPhase } from './types';

export class SystemRegistry {
  private readonly systems: System[] = [];

  register(system: System): void {
    this.systems.push(system);
    this.systems.sort((a, b) => a.priority - b.priority);
  }

  getByPhase(phase: SystemPhase): System[] {
    return this.systems.filter((system) => system.phase === phase);
  }

  clear(): void {
    this.systems.length = 0;
  }
}
