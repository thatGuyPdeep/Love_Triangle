import type { InteractionImpactType } from '@/characters/relationships';
import type { SimEvent } from '@/core/events';
import type { EmotionTag, EncodingContext } from './types';

const IMPACT_EMOTION: Record<InteractionImpactType, EmotionTag> = {
  compliment: 'joy',
  insult: 'anger',
  betrayal_witnessed: 'fear',
  secret_discovered: 'surprise',
  confession_accepted: 'joy',
  confession_rejected: 'sadness',
  favor_done: 'joy',
  rumour_believed_negative: 'anxiety',
};

const IMPACT_INTENSITY: Record<InteractionImpactType, number> = {
  compliment: 0.35,
  insult: 0.65,
  betrayal_witnessed: 0.9,
  secret_discovered: 0.75,
  confession_accepted: 0.7,
  confession_rejected: 0.6,
  favor_done: 0.4,
  rumour_believed_negative: 0.55,
};

const IMPACT_DELTA: Record<InteractionImpactType, number> = {
  compliment: 0.2,
  insult: 0.5,
  betrayal_witnessed: 0.8,
  secret_discovered: 0.6,
  confession_accepted: 0.45,
  confession_rejected: 0.4,
  favor_done: 0.25,
  rumour_believed_negative: 0.35,
};

const IMPACT_VALENCE: Record<InteractionImpactType, number> = {
  compliment: 0.5,
  insult: -0.7,
  betrayal_witnessed: -0.9,
  secret_discovered: -0.4,
  confession_accepted: 0.8,
  confession_rejected: -0.5,
  favor_done: 0.6,
  rumour_believed_negative: -0.55,
};

export function impactToSalience(impactType: InteractionImpactType): {
  emotionalIntensity: number;
  relationshipDelta: number;
  valence: number;
  emotionalTag: EmotionTag;
} {
  return {
    emotionalIntensity: IMPACT_INTENSITY[impactType],
    relationshipDelta: IMPACT_DELTA[impactType],
    valence: IMPACT_VALENCE[impactType],
    emotionalTag: IMPACT_EMOTION[impactType],
  };
}

export function utteranceToEncoding(
  event: SimEvent,
  listenerCharacterId: string,
  speakerCharacterId: string,
  speakerName: string,
): EncodingContext | null {
  const tags = event.payload.tags;
  if (!Array.isArray(tags)) {
    return null;
  }

  let impactType: InteractionImpactType | null = null;
  if (tags.includes('insult')) {
    impactType = 'insult';
  } else if (tags.includes('compliment')) {
    impactType = 'compliment';
  } else if (tags.includes('betrayal')) {
    impactType = 'betrayal_witnessed';
  }

  if (!impactType) {
    return null;
  }

  const salience = impactToSalience(impactType);

  return {
    characterId: listenerCharacterId,
    entityId: String(event.payload.listenerEntityId),
    ...salience,
    secretSeverity: 0,
    participants: [speakerCharacterId],
    locationId: event.locationId || undefined,
    episodeRef: event.id,
    source: 'experienced',
    summaryHint: speakerName,
  };
}

export function relationshipChangedToEncoding(
  event: SimEvent,
  fromCharacterId: string,
): EncodingContext | null {
  const impactType = event.payload.impactType;
  if (typeof impactType !== 'string') {
    return null;
  }

  if (!(impactType in IMPACT_INTENSITY)) {
    return null;
  }

  const typedImpact = impactType as InteractionImpactType;
  const salience = impactToSalience(typedImpact);
  const toCharacterId = event.payload.toCharacterId;

  return {
    characterId: fromCharacterId,
    entityId: String(event.payload.fromEntityId),
    ...salience,
    secretSeverity: 0,
    participants: typeof toCharacterId === 'string' ? [toCharacterId] : [],
    locationId: event.locationId || undefined,
    episodeRef: event.id,
    source: 'experienced',
    summaryHint: typeof toCharacterId === 'string' ? toCharacterId : 'someone',
  };
}

export function secretRevealedToEncoding(
  event: SimEvent,
  witnessCharacterId: string,
): EncodingContext {
  return {
    characterId: witnessCharacterId,
    entityId: witnessCharacterId,
    emotionalIntensity: 0.85,
    relationshipDelta: 0.3,
    secretSeverity: 0.9,
    valence: -0.5,
    emotionalTag: 'surprise',
    participants: event.actors,
    locationId: event.locationId || undefined,
    episodeRef: event.id,
    source: event.actors.includes(witnessCharacterId) ? 'experienced' : 'overheard',
    summaryHint: event.actors[0] ?? 'someone',
  };
}

export function emotionSpikeToEncoding(
  event: SimEvent,
  characterId: string,
): EncodingContext {
  const intensity = typeof event.payload.intensity === 'number' ? event.payload.intensity : 0.7;
  const valence = typeof event.payload.valence === 'number' ? event.payload.valence : -0.4;

  return {
    characterId,
    entityId: characterId,
    emotionalIntensity: intensity,
    relationshipDelta: 0.1,
    secretSeverity: 0,
    valence,
    emotionalTag: valence < 0 ? 'anxiety' : 'joy',
    participants: event.actors.filter((id) => id !== characterId),
    locationId: event.locationId || undefined,
    episodeRef: event.id,
    source: 'experienced',
    summaryHint: 'the moment',
  };
}
