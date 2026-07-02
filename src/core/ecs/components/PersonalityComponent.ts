import type { PersonalityProfile } from '@/characters/personality';

export type PersonalityComponent = PersonalityProfile;

export function createPersonalityComponent(profile: PersonalityProfile): PersonalityComponent {
  return { ...profile };
}
