import type { CharacterId } from '@/types';
import type { PlayerIntent, PlayerIntentType } from './types';

export interface CharacterLookup {
  id: CharacterId;
  name: string;
}

function resolveCharacterId(
  token: string,
  characters: CharacterLookup[],
): CharacterId | undefined {
  const normalized = token.trim().toLowerCase();
  const match = characters.find(
    (character) =>
      character.id.toLowerCase() === normalized ||
      character.name.toLowerCase() === normalized,
  );
  return match?.id;
}

function buildIntent(
  type: PlayerIntentType,
  rawInput: string,
  targetCharacterIds: CharacterId[],
  partial: Partial<PlayerIntent> = {},
): PlayerIntent {
  return {
    type,
    targetCharacterIds,
    rawInput,
    parseConfidence: partial.parseConfidence ?? 0.85,
    claimedTruth: partial.claimedTruth ?? true,
    ...partial,
  };
}

export function parsePlayerIntent(
  rawInput: string,
  characters: CharacterLookup[],
): PlayerIntent {
  const trimmed = rawInput.trim();
  if (!trimmed) {
    return buildIntent('unknown', rawInput, [], { parseConfidence: 0 });
  }

  const tellAbout = /^tell\s+(\w+)\s+(?:about|that)\s+(.+)$/i.exec(trimmed);
  if (tellAbout) {
    const targetId = resolveCharacterId(tellAbout[1], characters);
    if (targetId) {
      const subjectText = tellAbout[2].trim();
      const subjectCharacterId = resolveSubjectCharacter(subjectText, characters);
      return buildIntent('inform', rawInput, [targetId], {
        subject: subjectText,
        subjectCharacterId,
        parseConfidence: 0.9,
      });
    }
  }

  const tell = /^tell\s+(\w+)\s+(.+)$/i.exec(trimmed);
  if (tell) {
    const targetId = resolveCharacterId(tell[1], characters);
    if (targetId) {
      const subjectText = tell[2].trim();
      return buildIntent('inform', rawInput, [targetId], {
        subject: subjectText,
        subjectCharacterId: resolveSubjectCharacter(subjectText, characters),
        parseConfidence: 0.85,
      });
    }
  }

  const rumour = /^spread\s+(?:a\s+)?rumou?r\s+(?:to\s+)?(\w+)(?:\s+that\s+(.+))?$/i.exec(trimmed);
  if (rumour) {
    const targetId = resolveCharacterId(rumour[1], characters);
    if (targetId) {
      return buildIntent('rumour', rawInput, [targetId], {
        subject: rumour[2] ? rumour[2].trim() : 'unspecified rumour',
        parseConfidence: 0.88,
        claimedTruth: false,
      });
    }
  }

  const comfort = /^comfort\s+(\w+)$/i.exec(trimmed);
  if (comfort) {
    const targetId = resolveCharacterId(comfort[1], characters);
    if (targetId) {
      return buildIntent('comfort', rawInput, [targetId], { parseConfidence: 0.9 });
    }
  }

  const ask = /^ask\s+(\w+)(?:\s+about\s+(.+))?$/i.exec(trimmed);
  if (ask) {
    const targetId = resolveCharacterId(ask[1], characters);
    if (targetId) {
      return buildIntent('ask', rawInput, [targetId], {
        subject: ask[2] ? ask[2].trim() : undefined,
        subjectCharacterId: ask[2]
          ? resolveSubjectCharacter(ask[2], characters)
          : undefined,
        parseConfidence: 0.85,
        claimedTruth: false,
      });
    }
  }

  const accuse = /^accuse\s+(\w+)(?:\s+of\s+(.+))?$/i.exec(trimmed);
  if (accuse) {
    const targetId = resolveCharacterId(accuse[1], characters);
    if (targetId) {
      return buildIntent('accuse', rawInput, [targetId], {
        subject: accuse[2] ? accuse[2].trim() : 'wrongdoing',
        parseConfidence: 0.85,
      });
    }
  }

  return buildIntent('unknown', rawInput, [], { parseConfidence: 0.2 });
}

function resolveSubjectCharacter(
  subjectText: string,
  characters: CharacterLookup[],
): CharacterId | undefined {
  const lower = subjectText.toLowerCase();
  for (const character of characters) {
    if (
      lower.includes(character.name.toLowerCase()) ||
      lower.includes(character.id.toLowerCase())
    ) {
      return character.id;
    }
  }
  return undefined;
}
