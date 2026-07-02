export const PLAYER_INFLUENCE_THRESHOLDS = {
  ACCEPTED: 0.65,
  PARTIAL: 0.35,
} as const;

export const PLAYER_QUEUE_CAP = 10;

/** Baseline trust (0–1) for the player-as-confidant channel until player_proxy edges exist. */
export const PLAYER_CHANNEL_TRUST = 0.55;

export const KNOWLEDGE_CONFIDENCE = {
  accepted: 0.85,
  partial: 0.45,
  rejected: 0,
} as const;
