import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import type { Group } from 'three';
import { Vector3 } from 'three';
import { getCharacterPalette } from './sceneConstants';

interface CharacterAvatarProps {
  characterId: string;
  name: string;
  moodLabel: string;
  position: [number, number, number];
}

export function CharacterAvatar({ characterId, name, moodLabel, position }: CharacterAvatarProps) {
  const groupRef = useRef<Group>(null);
  const target = useRef(new Vector3(...position));

  target.current.set(...position);

  useFrame((_, delta) => {
    if (!groupRef.current) {
      return;
    }

    groupRef.current.position.lerp(target.current, Math.min(1, delta * 6));
  });

  const colors = getCharacterPalette(characterId);
  const isStressed = /anxious|angry|tense|hurt|sad|upset/i.test(moodLabel);
  const emissiveIntensity = isStressed ? 0.45 : 0.12;

  return (
    <group ref={groupRef} position={position}>
      <mesh position={[0, 0.55, 0]} castShadow>
        <cylinderGeometry args={[0.22, 0.28, 0.7, 8]} />
        <meshStandardMaterial
          color={colors.primary}
          emissive={colors.emissive}
          emissiveIntensity={emissiveIntensity}
        />
      </mesh>
      <mesh position={[0, 1.05, 0]} castShadow>
        <sphereGeometry args={[0.22, 12, 12]} />
        <meshStandardMaterial color={colors.secondary} />
      </mesh>
      <Html position={[0, 1.55, 0]} center distanceFactor={10} style={{ pointerEvents: 'none' }}>
        <div className="scene-label">
          <span className="scene-label__name">{name}</span>
          <span className="scene-label__mood">{moodLabel}</span>
        </div>
      </Html>
    </group>
  );
}
