import type { RelationshipSeed } from '@/characters/relationships';

export const sunsetCafeRelationshipSeeds: RelationshipSeed[] = [
  {
    fromCharacterId: 'emma',
    toCharacterId: 'jake',
    bondType: 'romantic',
    tags: ['couple'],
    metrics: { trust: 70, love: 75, attraction: 80, familiarity: 70 },
  },
  {
    fromCharacterId: 'jake',
    toCharacterId: 'emma',
    bondType: 'romantic',
    tags: ['couple'],
    metrics: { trust: 65, love: 60, attraction: 75, familiarity: 70 },
  },
  {
    fromCharacterId: 'liam',
    toCharacterId: 'emma',
    bondType: 'mixed',
    tags: ['friend', 'hope'],
    metrics: { trust: 80, love: 55, attraction: 70, familiarity: 75 },
  },
  {
    fromCharacterId: 'emma',
    toCharacterId: 'liam',
    bondType: 'platonic',
    tags: ['friend'],
    metrics: { trust: 85, love: 40, attraction: 45, familiarity: 80 },
  },
  {
    fromCharacterId: 'mia',
    toCharacterId: 'emma',
    bondType: 'platonic',
    tags: ['strategic'],
    metrics: { trust: 50, love: 20, attraction: 10, suspicion: 25 },
  },
  {
    fromCharacterId: 'emma',
    toCharacterId: 'mia',
    bondType: 'platonic',
    metrics: { trust: 60, love: 25, attraction: 15, familiarity: 40 },
  },
  {
    fromCharacterId: 'jake',
    toCharacterId: 'liam',
    bondType: 'platonic',
    tags: ['friends'],
    metrics: { trust: 60, love: 35, respect: 55, familiarity: 50 },
  },
  {
    fromCharacterId: 'liam',
    toCharacterId: 'jake',
    bondType: 'platonic',
    tags: ['friends'],
    metrics: { trust: 60, love: 30, respect: 50, familiarity: 50 },
  },
  {
    fromCharacterId: 'mia',
    toCharacterId: 'jake',
    bondType: 'platonic',
    metrics: { trust: 45, love: 15, attraction: 20, suspicion: 30 },
  },
  {
    fromCharacterId: 'jake',
    toCharacterId: 'mia',
    bondType: 'platonic',
    metrics: { trust: 40, love: 10, suspicion: 35 },
  },
];
