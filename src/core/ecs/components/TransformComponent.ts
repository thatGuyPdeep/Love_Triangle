import type { LocationId } from '@/types';

export interface Vec3 {
  x: number;
  y: number;
  z: number;
}

export interface TransformComponent {
  roomId: LocationId;
  position: Vec3;
  rotation: number;
}

export const ORIGIN: Vec3 = { x: 0, y: 0, z: 0 };

export function createTransformComponent(
  partial: Partial<TransformComponent> & Pick<TransformComponent, 'roomId'>,
): TransformComponent {
  return {
    roomId: partial.roomId,
    position: partial.position ?? ORIGIN,
    rotation: partial.rotation ?? 0,
  };
}
