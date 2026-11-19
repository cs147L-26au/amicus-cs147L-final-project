export type Coordinates = { latitude: number; longitude: number };

const TILE_SIZE = 256;
const ZOOM = 15;
const MAX_LATITUDE = 85.05112878;

function worldPoint({ latitude, longitude }: Coordinates, zoom: number) {
  const worldSize = TILE_SIZE * 2 ** zoom;
  const latitudeRadians =
    (Math.max(-MAX_LATITUDE, Math.min(MAX_LATITUDE, latitude)) * Math.PI) / 180;
  return {
    x: ((longitude + 180) / 360) * worldSize,
    y: ((1 - Math.asinh(Math.tan(latitudeRadians)) / Math.PI) / 2) * worldSize,
  };
}

export function panMap(center: Coordinates, zoom: number, dx: number, dy: number): Coordinates {
  const worldSize = TILE_SIZE * 2 ** zoom;
  const point = worldPoint(center, zoom);
  const x = (((point.x - dx) % worldSize) + worldSize) % worldSize;
  const y = Math.max(0, Math.min(worldSize, point.y - dy));
  return {
    longitude: (x / worldSize) * 360 - 180,
    latitude: (Math.atan(Math.sinh(Math.PI * (1 - 2 * y / worldSize))) * 180) / Math.PI,
  };
}

export function getMarkerOffset(center: Coordinates, marker: Coordinates, zoom: number) {
  const worldSize = TILE_SIZE * 2 ** zoom;
  const centerPoint = worldPoint(center, zoom);
  const markerPoint = worldPoint(marker, zoom);
  let dx = markerPoint.x - centerPoint.x;
  if (dx > worldSize / 2) dx -= worldSize;
  if (dx < -worldSize / 2) dx += worldSize;
  return { x: dx, y: markerPoint.y - centerPoint.y };
}

export function getMapTiles(
  center: Coordinates,
  width: number,
  height: number,
  zoom = ZOOM,
) {
  const tilesPerSide = 2 ** zoom;
  const point = worldPoint(center, zoom);
  const left = point.x - width / 2;
  const top = point.y - height / 2;
  const tiles: { x: number; y: number; left: number; top: number; id: string }[] = [];

  for (let y = Math.floor(top / TILE_SIZE); y < Math.ceil((top + height) / TILE_SIZE); y++) {
    if (y < 0 || y >= tilesPerSide) continue;
    for (let x = Math.floor(left / TILE_SIZE); x < Math.ceil((left + width) / TILE_SIZE); x++) {
      tiles.push({
        x: ((x % tilesPerSide) + tilesPerSide) % tilesPerSide,
        y,
        left: x * TILE_SIZE - left,
        top: y * TILE_SIZE - top,
        id: `${x}:${y}`,
      });
    }
  }
  return tiles;
}

export const MAP_TILE_SIZE = TILE_SIZE;
export const MAP_ZOOM = ZOOM;
