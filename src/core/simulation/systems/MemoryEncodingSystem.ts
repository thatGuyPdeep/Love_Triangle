import type { EventBus, EventFactory } from '@/core/events';
import type { World } from '@/core/world';
import type { System, SystemContext } from '@/core/simulation/types';
import {
  emotionSpikeToEncoding,
  relationshipChangedToEncoding,
  secretRevealedToEncoding,
  utteranceToEncoding,
} from '@/characters/memory';
import {
  resolveCharacterName,
  resolveEntityByCharacterId,
  storeMemoryForEntity,
} from '@/core/simulation/memory/storeMemory';

export class MemoryEncodingSystem implements System {
  readonly id = 'memory_encoding';
  readonly priority = 90;
  readonly phase = 'post';

  private bound = false;

  bind(world: World, eventBus: EventBus, eventFactory: EventFactory): void {
    if (this.bound) {
      return;
    }

    eventBus.subscribe('conversation.utterance', (event) => {
      this.onUtterance(world, eventBus, eventFactory, event);
    });

    eventBus.subscribe('relationship.changed', (event) => {
      this.onRelationshipChanged(world, eventBus, eventFactory, event);
    });

    eventBus.subscribe('secret.revealed', (event) => {
      this.onSecretRevealed(world, eventBus, eventFactory, event);
    });

    eventBus.subscribe('player.action', (event) => {
      this.onPlayerAction(world, eventBus, eventFactory, event);
    });

    eventBus.subscribe('character.emotion_spike', (event) => {
      this.onEmotionSpike(world, eventBus, eventFactory, event);
    });

    this.bound = true;
  }

  execute(_context: SystemContext): void {
    // Event-driven via bind().
  }

  private onUtterance(
    world: World,
    eventBus: EventBus,
    eventFactory: EventFactory,
    event: Parameters<EventBus['emit']>[0],
  ): void {
    const listenerId = event.payload.listenerEntityId;
    const speakerId = event.payload.speakerEntityId;
    if (typeof listenerId !== 'string' || typeof speakerId !== 'string') {
      return;
    }

    const listener = world.components.identity.get(listenerId);
    const speaker = world.components.identity.get(speakerId);
    if (!listener || !speaker) {
      return;
    }

    const context = utteranceToEncoding(
      event,
      listener.characterId,
      speaker.characterId,
      speaker.name,
    );
    if (!context) {
      return;
    }

    storeMemoryForEntity(world, eventFactory, eventBus, listenerId, context, speaker.name, event);
  }

  private onRelationshipChanged(
    world: World,
    eventBus: EventBus,
    eventFactory: EventFactory,
    event: Parameters<EventBus['emit']>[0],
  ): void {
    const fromEntityId = event.payload.fromEntityId;
    if (typeof fromEntityId !== 'string') {
      return;
    }

    const fromIdentity = world.components.identity.get(fromEntityId);
    if (!fromIdentity) {
      return;
    }

    const context = relationshipChangedToEncoding(event, fromIdentity.characterId);
    if (!context) {
      return;
    }

    const toCharacterId = event.payload.toCharacterId;
    const participantName =
      typeof toCharacterId === 'string'
        ? resolveCharacterName(world, toCharacterId)
        : 'someone';

    storeMemoryForEntity(
      world,
      eventFactory,
      eventBus,
      fromEntityId,
      context,
      participantName,
      event,
    );
  }

  private onSecretRevealed(
    world: World,
    eventBus: EventBus,
    eventFactory: EventFactory,
    event: Parameters<EventBus['emit']>[0],
  ): void {
    const involved = new Set([...event.actors, ...event.witnesses]);

    for (const characterId of involved) {
      const entityId = resolveEntityByCharacterId(world, characterId);
      if (!entityId) {
        continue;
      }

      const context = secretRevealedToEncoding(event, characterId);
      const participantName = resolveCharacterName(world, event.actors[0] ?? characterId);
      storeMemoryForEntity(world, eventFactory, eventBus, entityId, context, participantName, event);
    }
  }

  private onPlayerAction(
    world: World,
    eventBus: EventBus,
    eventFactory: EventFactory,
    event: Parameters<EventBus['emit']>[0],
  ): void {
    const targetId = event.payload.targetCharacterId;
    if (typeof targetId !== 'string') {
      return;
    }

    const entityId = resolveEntityByCharacterId(world, targetId);
    if (!entityId) {
      return;
    }

    const context = emotionSpikeToEncoding(event, targetId);
    storeMemoryForEntity(world, eventFactory, eventBus, entityId, context, 'the player', event);
  }

  private onEmotionSpike(
    world: World,
    eventBus: EventBus,
    eventFactory: EventFactory,
    event: Parameters<EventBus['emit']>[0],
  ): void {
    const characterId = event.actors[0];
    if (!characterId) {
      return;
    }

    const entityId = resolveEntityByCharacterId(world, characterId);
    if (!entityId) {
      return;
    }

    const context = emotionSpikeToEncoding(event, characterId);
    storeMemoryForEntity(world, eventFactory, eventBus, entityId, context, 'the moment', event);
  }
}
