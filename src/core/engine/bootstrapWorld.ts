import { bootstrapSimulation } from './simulationSession';

/** @deprecated Use bootstrapSimulation */
export function bootstrapWorld(seed = 'dev-seed') {
  return bootstrapSimulation(seed).world;
}
