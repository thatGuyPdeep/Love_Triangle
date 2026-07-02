export interface IdentityComponent {
  name: string;
  portraitId: string;
  role: string;
}

export function createIdentityComponent(
  partial: Partial<IdentityComponent> & Pick<IdentityComponent, 'name'>,
): IdentityComponent {
  return {
    portraitId: partial.portraitId ?? 'default',
    role: partial.role ?? 'unknown',
    name: partial.name,
  };
}
