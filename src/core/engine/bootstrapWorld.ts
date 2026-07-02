import { createDemoWorld, type World } from '@/core/world';

let activeWorld: World | null = null;

export function bootstrapWorld(seed = 'dev-seed'): World {
  activeWorld = createDemoWorld(seed);
  return activeWorld;
}

export function getActiveWorld(): World | null {
  return activeWorld;
}

export function resetActiveWorld(): void {
  activeWorld = null;
}
