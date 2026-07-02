import type { System, SystemContext } from '@/core/simulation/types';

export class MovementSystem implements System {
  readonly id = 'movement';
  readonly priority = 72;
  readonly phase = 'sim';

  execute(context: SystemContext): void {
    const { world, eventBus, eventFactory, timestamp } = context;

    for (const [entityId, identity] of world.components.identity.query()) {
      if (world.entities.getType(entityId) !== 'character') {
        continue;
      }

      const behavior = world.components.behavior.get(entityId);
      const action = behavior?.pendingAction;
      if (!behavior || !action || action.type !== 'move' || !action.destinationRoomId) {
        continue;
      }

      const transform = world.components.transform.get(entityId);
      if (!transform || transform.roomId === action.destinationRoomId) {
        continue;
      }

      const fromRoom = transform.roomId;
      world.components.transform.set(entityId, {
        ...transform,
        roomId: action.destinationRoomId,
      });

      world.components.behavior.set(entityId, {
        ...behavior,
        pendingAction: null,
        lastActionType: 'move',
        lastActionTick: timestamp.tick,
      });

      const event = eventFactory.create({
        type: 'character.moved',
        timestamp,
        actors: [identity.characterId],
        locationId: action.destinationRoomId,
        payload: {
          entityId,
          characterId: identity.characterId,
          fromRoomId: fromRoom,
          toRoomId: action.destinationRoomId,
        },
        dramaWeight: 0.15,
      });

      world.recordEvent(event);
      eventBus.emit(event);
    }

    world.bumpVersion();
  }
}
