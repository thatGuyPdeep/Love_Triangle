export function WarmLighting() {
  return (
    <>
      <ambientLight intensity={0.35} color="#f5d0a8" />
      <directionalLight
        castShadow
        position={[6, 12, 4]}
        intensity={1.1}
        color="#ffd9a0"
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-camera-far={40}
        shadow-camera-left={-20}
        shadow-camera-right={20}
        shadow-camera-top={20}
        shadow-camera-bottom={-20}
      />
      <pointLight position={[-4, 3, 2]} intensity={0.4} color="#e85d4c" distance={12} />
      <pointLight position={[18, 3, 0]} intensity={0.25} color="#d4a853" distance={10} />
    </>
  );
}
