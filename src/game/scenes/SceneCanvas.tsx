import { Canvas } from '@react-three/fiber';
import { ContactShadows, OrbitControls } from '@react-three/drei';
import type { CharacterSnapshot } from '@/types';
import { SunsetCafeWorld } from './SunsetCafeWorld';
import { WarmLighting } from './WarmLighting';

interface SceneCanvasProps {
  characters: CharacterSnapshot[];
}

export function SceneCanvas({ characters }: SceneCanvasProps) {
  return (
    <Canvas shadows camera={{ position: [0, 10, 16], fov: 42 }} className="scene-canvas">
      <color attach="background" args={['#1a1412']} />
      <fog attach="fog" args={['#1a1412', 18, 42]} />
      <WarmLighting />
      <SunsetCafeWorld characters={characters} />
      <ContactShadows opacity={0.35} blur={2.5} far={18} position={[0, 0.01, 0]} />
      <OrbitControls
        enablePan
        maxPolarAngle={Math.PI / 2.15}
        minDistance={8}
        maxDistance={30}
        target={[0, 0, 0]}
      />
    </Canvas>
  );
}
