import type { AutonomousAction } from '@/characters/autonomy';

export interface BehaviorComponent {
  pendingAction: AutonomousAction | null;
  lastActionType: string | null;
  lastActionTick: number;
}

export function createBehaviorComponent(): BehaviorComponent {
  return {
    pendingAction: null,
    lastActionType: null,
    lastActionTick: 0,
  };
}
