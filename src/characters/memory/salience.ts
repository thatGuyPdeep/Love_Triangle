import { MEMORY_CONSTANTS } from './constants';

export interface SalienceInput {
  emotionalIntensity: number;
  relationshipDelta: number;
  secretSeverity: number;
}

export function computeSalience(input: SalienceInput): number {
  return (
    input.emotionalIntensity * 0.5 +
    Math.abs(input.relationshipDelta) * 0.3 +
    input.secretSeverity * 0.2
  );
}

export function passesSalienceFilter(input: SalienceInput): boolean {
  return computeSalience(input) >= MEMORY_CONSTANTS.SALIENCE_THRESHOLD;
}
