import type { RoomLayout } from './sceneConstants';

interface RoomClusterProps {
  room: RoomLayout;
}

export function RoomCluster({ room }: RoomClusterProps) {
  const [ox, oy, oz] = room.worldOffset;
  const [width, , depth] = room.size;
  const wallHeight = 2.4;

  return (
    <group position={[ox, oy, oz]}>
      <mesh receiveShadow position={[0, 0, 0]}>
        <boxGeometry args={[width, 0.12, depth]} />
        <meshStandardMaterial color={room.floorColor} roughness={0.85} />
      </mesh>

      <mesh receiveShadow position={[0, wallHeight / 2, -depth / 2 + 0.08]}>
        <boxGeometry args={[width, wallHeight, 0.15]} />
        <meshStandardMaterial color={room.wallColor} />
      </mesh>
      <mesh receiveShadow position={[-width / 2 + 0.08, wallHeight / 2, 0]}>
        <boxGeometry args={[0.15, wallHeight, depth]} />
        <meshStandardMaterial color={room.wallColor} />
      </mesh>
      <mesh receiveShadow position={[width / 2 - 0.08, wallHeight / 2, 0]}>
        <boxGeometry args={[0.15, wallHeight, depth]} />
        <meshStandardMaterial color={room.wallColor} />
      </mesh>

      {room.id === 'cafe_main' && (
        <>
          <mesh castShadow position={[-2, 0.45, 1.2]}>
            <boxGeometry args={[1.8, 0.9, 1]} />
            <meshStandardMaterial color="#4a3f38" />
          </mesh>
          <mesh castShadow position={[2.5, 0.35, -1.5]}>
            <cylinderGeometry args={[0.5, 0.5, 0.7, 12]} />
            <meshStandardMaterial color="#5c4a3a" />
          </mesh>
        </>
      )}

      {room.id === 'back_alley' && (
        <mesh castShadow position={[0, 0.6, 0]}>
          <boxGeometry args={[1.2, 1.2, 2.5]} />
          <meshStandardMaterial color="#1f1b19" />
        </mesh>
      )}

      {room.id === 'apartment_lobby' && (
        <mesh castShadow position={[0, 0.5, -1.5]}>
          <boxGeometry args={[2.5, 1, 0.4]} />
          <meshStandardMaterial color="#4a4038" />
        </mesh>
      )}
    </group>
  );
}
