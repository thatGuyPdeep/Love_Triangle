import type { GoalStack } from '@/characters/goals';

export type GoalComponent = GoalStack;

export function createGoalComponent(
  partial: Partial<GoalStack> & Pick<GoalStack, 'longTerm'>,
): GoalComponent {
  const current = partial.current !== undefined ? partial.current : (partial.longTerm[0] ?? null);

  return {
    longTerm: partial.longTerm,
    shortTerm: partial.shortTerm ?? [],
    current,
  };
}
