export type SecretType = 'crush' | 'affair' | 'debt' | 'lie' | 'ambition' | 'past_event';

export interface Secret {
  id: string;
  type: SecretType;
  content: string;
  severity: number;
  stressPerDayHidden: number;
  knownBy: string[];
}

export interface SecretComponent {
  secrets: Secret[];
}

export function createSecretComponent(secrets: Secret[]): SecretComponent {
  return { secrets };
}
