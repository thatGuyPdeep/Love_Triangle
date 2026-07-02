import type { CharacterSnapshot } from '@/types';
import { CharacterAvatar } from './CharacterAvatar';
import { RoomCluster } from './RoomCluster';
import { SUNSET_CAFE_ROOMS, toWorldPosition } from './sceneConstants';

interface SunsetCafeWorldProps {
  characters: CharacterSnapshot[];
}

export function SunsetCafeWorld({ characters }: SunsetCafeWorldProps) {
  return (
    <>
      {SUNSET_CAFE_ROOMS.map((room) => (
        <RoomCluster key={room.id} room={room} />
      ))}

      {characters.map((character) => {
        const worldPos = toWorldPosition(character.roomId, character.position);

        return (
          <CharacterAvatar
            key={character.entityId}
            characterId={character.characterId}
            name={character.name}
            moodLabel={character.moodLabel}
            position={worldPos}
          />
        );
      })}
    </>
  );
}
