/**
 * Geometry of the five service connections.
 * `anchor` is the point on the globe where the cable leaves the surface.
 * `node` is an angular offset (degrees) + radius for the orbiting service node.
 * Content (titles, descriptions) lives in the dictionaries so it can be localised.
 */
export const serviceIds = ['social', 'experience3d', 'software', 'ecommerce', 'seo'] as const;
export type ServiceId = (typeof serviceIds)[number];

export type ServiceGeo = {
  id: ServiceId;
  num: string;
  anchor: { lat: number; lon: number; city: string };
  node: { dLat: number; dLon: number; radius: number };
  phase: number;
};

export const servicesGeo: ServiceGeo[] = [
  {
    id: 'social',
    num: '01',
    anchor: { lat: 41.01, lon: 28.98, city: 'Istanbul' },
    node: { dLat: -15, dLon: 20, radius: 1.95 },
    phase: 0,
  },
  {
    id: 'experience3d',
    num: '02',
    anchor: { lat: 35.68, lon: 139.69, city: 'Tokyo' },
    node: { dLat: 18, dLon: 12, radius: 2.0 },
    phase: 1.7,
  },
  {
    id: 'software',
    num: '03',
    anchor: { lat: 37.77, lon: -122.42, city: 'San Francisco' },
    node: { dLat: 15, dLon: -18, radius: 1.95 },
    phase: 3.1,
  },
  {
    id: 'ecommerce',
    num: '04',
    anchor: { lat: 51.51, lon: -0.13, city: 'London' },
    node: { dLat: 17, dLon: -16, radius: 1.9 },
    phase: 4.4,
  },
  {
    id: 'seo',
    num: '05',
    anchor: { lat: -23.55, lon: -46.63, city: 'São Paulo' },
    node: { dLat: -16, dLon: -12, radius: 1.95 },
    phase: 5.6,
  },
];

/** City hubs used for the ambient data arcs. */
export const hubs: [number, number][] = [
  [41.01, 28.98], // Istanbul
  [51.51, -0.13], // London
  [40.71, -74.0], // New York
  [35.68, 139.69], // Tokyo
  [25.2, 55.27], // Dubai
  [1.35, 103.82], // Singapore
  [37.77, -122.42], // San Francisco
  [-23.55, -46.63], // São Paulo
  [52.52, 13.4], // Berlin
  [-33.87, 151.21], // Sydney
  [6.52, 3.38], // Lagos
  [19.08, 72.88], // Mumbai
  [43.65, -79.38], // Toronto
  [55.76, 37.62], // Moscow
];

export const arcPairs: [number, number][] = [
  [0, 1],
  [0, 4],
  [0, 8],
  [1, 2],
  [2, 6],
  [2, 7],
  [3, 5],
  [3, 6],
  [4, 11],
  [5, 9],
  [0, 10],
  [12, 1],
  [13, 3],
  [11, 5],
  [7, 10],
  [8, 13],
];
