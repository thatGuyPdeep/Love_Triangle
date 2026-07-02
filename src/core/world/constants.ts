export const WORLD_SCHEMA_VERSION = '1.0.0';

export const DEFAULT_WORLD_SPEEDS = [0, 1, 2, 4, 8] as const;

export type WorldSpeed = (typeof DEFAULT_WORLD_SPEEDS)[number];
