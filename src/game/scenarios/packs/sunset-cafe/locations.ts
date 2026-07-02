import type { LocationDefinition } from '../../types';

export const sunsetCafeLocations: LocationDefinition[] = [
  {
    id: 'cafe_main',
    name: 'Sunset Café',
    privacy: 'public',
    capacity: 12,
    adjacent: ['back_alley', 'apartment_lobby'],
  },
  {
    id: 'back_alley',
    name: 'Back Alley',
    privacy: 'private',
    capacity: 4,
    adjacent: ['cafe_main'],
  },
  {
    id: 'apartment_lobby',
    name: 'Apartment Lobby',
    privacy: 'semi_private',
    capacity: 6,
    adjacent: ['cafe_main'],
  },
];
