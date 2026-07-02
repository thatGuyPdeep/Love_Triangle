export type GoalType = 'long_term' | 'short_term';

export interface Goal {
  id: string;
  description: string;
  priority: number;
  type: GoalType;
}

export interface GoalStack {
  longTerm: Goal[];
  shortTerm: Goal[];
  current: Goal | null;
}
