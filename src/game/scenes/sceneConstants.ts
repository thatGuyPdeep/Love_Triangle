export const CHARACTER_COLORS = {
  emma: { primary: '#c4726e', secondary: '#f5efe8', emissive: '#e8a09c' },
  jake: { primary: '#2c3e50', secondary: '#5d6d7e', emissive: '#d4a853' },
  liam: { primary: '#5a7a9f', secondary: '#8b8178', emissive: '#c9934a' },
  mia: { primary: '#7a4a6a', secondary: '#b87a8a', emissive: '#9a6a8a' },
} as const;

export type ScenarioCharacterId = keyof typeof CHARACTER_COLORS;

const DEFAULT_CHARACTER_PALETTE = {
  primary: '#8a8078',
  secondary: '#c8beb4',
  emissive: '#a89888',
};

export function getCharacterPalette(characterId: string) {
  if (characterId in CHARACTER_COLORS) {
    return CHARACTER_COLORS[characterId as ScenarioCharacterId];
  }

  return DEFAULT_CHARACTER_PALETTE;
}

export interface RoomLayout {
  id: string;
  label: string;
  worldOffset: [number, number, number];
  size: [number, number, number];
  floorColor: string;
  wallColor: string;
}

export const SUNSET_CAFE_ROOMS: RoomLayout[] = [
  {
    id: 'cafe_main',
    label: 'Sunset Café',
    worldOffset: [0, 0, 0],
    size: [14, 0.15, 10],
    floorColor: '#3d3430',
    wallColor: '#2a2220',
  },
  {
    id: 'back_alley',
    label: 'Back Alley',
    worldOffset: [-16, 0, 0],
    size: [7, 0.15, 8],
    floorColor: '#2e2a28',
    wallColor: '#1f1b19',
  },
  {
    id: 'apartment_lobby',
    label: 'Apartment Lobby',
    worldOffset: [16, 0, 0],
    size: [8, 0.15, 8],
    floorColor: '#35302c',
    wallColor: '#252019',
  },
];

export function getRoomLayout(roomId: string): RoomLayout | undefined {
  return SUNSET_CAFE_ROOMS.find((room) => room.id === roomId);
}

export function toWorldPosition(
  roomId: string,
  local: { x: number; y: number; z: number },
): [number, number, number] {
  const room = getRoomLayout(roomId);
  if (!room) {
    return [local.x, local.y, local.z];
  }

  return [
    room.worldOffset[0] + local.x,
    room.worldOffset[1] + local.y,
    room.worldOffset[2] + local.z,
  ];
}
