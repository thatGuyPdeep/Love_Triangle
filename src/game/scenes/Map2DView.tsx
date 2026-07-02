import type { CharacterSnapshot } from '@/types';
import { getCharacterPalette, SUNSET_CAFE_ROOMS, toWorldPosition } from './sceneConstants';

interface Map2DViewProps {
  characters: CharacterSnapshot[];
}

const MAP_VIEW = { minX: -22, minZ: -7, width: 46, height: 14 };

function toSvgX(worldX: number): number {
  return worldX - MAP_VIEW.minX;
}

function toSvgY(worldZ: number): number {
  return worldZ - MAP_VIEW.minZ;
}

export function Map2DView({ characters }: Map2DViewProps) {
  return (
    <svg
      className="map-2d"
      viewBox={`0 0 ${String(MAP_VIEW.width)} ${String(MAP_VIEW.height)}`}
      role="img"
      aria-label="Top-down map of Sunset Café locations"
    >
      <defs>
        <pattern id="map-grid" width="2" height="2" patternUnits="userSpaceOnUse">
          <path d="M 2 0 L 0 0 0 2" fill="none" stroke="rgba(255,255,255,0.04)" strokeWidth="0.05" />
        </pattern>
      </defs>

      <rect width={MAP_VIEW.width} height={MAP_VIEW.height} fill="#14100f" />
      <rect width={MAP_VIEW.width} height={MAP_VIEW.height} fill="url(#map-grid)" />

      {SUNSET_CAFE_ROOMS.map((room) => {
        const [ox, , oz] = room.worldOffset;
        const [width, , depth] = room.size;
        const x = toSvgX(ox - width / 2);
        const y = toSvgY(oz - depth / 2);

        return (
          <g key={room.id}>
            <rect
              x={x}
              y={y}
              width={width}
              height={depth}
              rx={0.4}
              fill={room.floorColor}
              stroke="rgba(255,255,255,0.12)"
              strokeWidth={0.12}
            />
            <text
              x={toSvgX(ox)}
              y={toSvgY(oz) - depth / 2 + 0.9}
              textAnchor="middle"
              className="map-2d__room-label"
            >
              {room.label}
            </text>
          </g>
        );
      })}

      {characters.map((character) => {
        const [wx, , wz] = toWorldPosition(character.roomId, character.position);
        const color = getCharacterPalette(character.characterId).primary;

        return (
          <g key={character.entityId} transform={`translate(${String(toSvgX(wx))}, ${String(toSvgY(wz))})`}>
            <circle r={0.55} fill={color} stroke="#f5efe8" strokeWidth={0.12} />
            <text y={1.1} textAnchor="middle" className="map-2d__char-label">
              {character.name}
            </text>
          </g>
        );
      })}
    </svg>
  );
}
