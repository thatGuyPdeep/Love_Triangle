export interface IdentityComponent {
  characterId: string;
  name: string;
  age: number;
  portraitId: string;
  role: string;
}

export function createIdentityComponent(
  partial: Partial<IdentityComponent> & Pick<IdentityComponent, 'name' | 'characterId'>,
): IdentityComponent {
  return {
    characterId: partial.characterId,
    name: partial.name,
    age: partial.age ?? 25,
    portraitId: partial.portraitId ?? partial.characterId,
    role: partial.role ?? 'unknown',
  };
}
