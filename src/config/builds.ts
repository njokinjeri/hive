export type StructureId = 'tower' | 'geodesic' | 'pavilion' | 'comb';
export type CameraFocusId = 'full' | 'detail' | 'site';

export interface CameraPose {
  readonly pos: readonly [number, number, number];
  readonly target: readonly [number, number, number];
}

export interface BuildSpec {
  readonly title: string;
  readonly site: string;
  readonly body: string;
  readonly minDist: number;
  readonly maxDist: number;
  readonly views: Record<CameraFocusId, CameraPose>;
}

export const STRUCTURE_IDS: readonly StructureId[] = [
  'tower',
  'geodesic',
  'pavilion',
  'comb',
];

export const DEFAULT_STRUCTURE_ID: StructureId = 'tower';
export const DEFAULT_SUN_VALUE = 0.54;

export const BUILD_NOTES: Record<StructureId, BuildSpec> = {
  tower: {
    title: 'Hex Tower',
    site: 'Dense Urban Canyon',
    body: 'An open hexagonal exoskeleton carries the tower’s load on the outside, shading recessed floor plates from harsh city glare while framing views down the avenue.',
    minDist: 5.0,
    maxDist: 68,
    views: {
      full: { pos: [21.5, 16.5, 26.5], target: [0, 8.6, 0] },
      detail: { pos: [7.6, 10.2, 8.8], target: [0, 9.2, 0] },
      site: { pos: [30.0, 25.0, 32.0], target: [0, 4.5, 0] },
    },
  },
  geodesic: {
    title: 'Geodesic House',
    site: 'Rolling Meadow & Terraced Ridge',
    body: 'Shared-wall hexagons and pentagons meet seamlessly across a sliced dome, resting on a stepped plinth carved into quiet garden terraces.',
    minDist: 4.2,
    maxDist: 56,
    views: {
      full: { pos: [16.5, 10.2, 19.5], target: [0, 3.8, 0] },
      detail: { pos: [7.4, 5.2, 8.2], target: [0, 4.1, 0] },
      site: { pos: [24.5, 18.0, 26.0], target: [0, 2.2, 0] },
    },
  },
  pavilion: {
    title: 'Comb Pavilion',
    site: 'Sculptural Park & Waterway Basin',
    body: 'Clustered open cells spring from two shoreline anchors and arch overhead, casting shifting honeycomb shadows across the water basin and park walk.',
    minDist: 4.2,
    maxDist: 56,
    views: {
      full: { pos: [17.2, 9.8, 20.2], target: [0, 3.5, 0] },
      detail: { pos: [6.8, 6.2, 6.4], target: [0.4, 4.8, -3.0] },
      site: { pos: [24.0, 17.5, 27.0], target: [0, 2.0, 1.5] },
    },
  },
  comb: {
    title: 'Comb Block',
    site: 'Civic Plaza & Courtyard Precinct',
    body: 'Three stacked volumes cantilever over a gridded public square, their outer walls eroded into deep honeycomb pockets around sheltered ribbon windows.',
    minDist: 4.8,
    maxDist: 62,
    views: {
      full: { pos: [19.2, 11.4, 22.0], target: [0, 3.8, 0] },
      detail: { pos: [8.4, 5.8, 9.4], target: [0.6, 3.6, 0.2] },
      site: { pos: [26.5, 19.5, 28.0], target: [0, 2.4, -1.0] },
    },
  },
};
