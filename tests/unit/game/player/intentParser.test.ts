import { describe, expect, it } from 'vitest';
import { parsePlayerIntent } from '@/game/player';

const CAST = [
  { id: 'emma', name: 'Emma' },
  { id: 'jake', name: 'Jake' },
  { id: 'liam', name: 'Liam' },
  { id: 'mia', name: 'Mia' },
];

describe('parsePlayerIntent', () => {
  it('parses tell X about Y inform intents', () => {
    const intent = parsePlayerIntent('Tell Jake that Emma seems distant lately', CAST);

    expect(intent.type).toBe('inform');
    expect(intent.targetCharacterIds).toEqual(['jake']);
    expect(intent.subjectCharacterId).toBe('emma');
    expect(intent.parseConfidence).toBeGreaterThanOrEqual(0.85);
  });

  it('parses comfort actions', () => {
    const intent = parsePlayerIntent('comfort emma', CAST);
    expect(intent.type).toBe('comfort');
    expect(intent.targetCharacterIds).toEqual(['emma']);
  });

  it('returns unknown for empty input', () => {
    const intent = parsePlayerIntent('   ', CAST);
    expect(intent.type).toBe('unknown');
    expect(intent.parseConfidence).toBe(0);
  });
});
