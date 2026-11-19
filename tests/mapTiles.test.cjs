const { test } = require("node:test");
const assert = require("node:assert/strict");
const { getMapTiles, getMarkerOffset, MAP_TILE_SIZE, MAP_ZOOM, panMap } = require("../src/utils/mapTiles.ts");

test("tiles cover the viewport and center the requested coordinates", () => {
  const tiles = getMapTiles({ latitude: 0, longitude: 0 }, 512, 256);
  assert.deepEqual(
    tiles.map(({ x, y, left, top }) => ({ x, y, left, top })),
    [
      { x: 16383, y: 16383, left: 0, top: -128 },
      { x: 16384, y: 16383, left: 256, top: -128 },
      { x: 16383, y: 16384, left: 0, top: 128 },
      { x: 16384, y: 16384, left: 256, top: 128 },
    ],
  );
  assert.equal(MAP_TILE_SIZE, 256);
  assert.equal(MAP_ZOOM, 15);
});

test("tiles wrap at the antimeridian and stay in the valid latitude range", () => {
  const antimeridian = getMapTiles({ latitude: 0, longitude: 180 }, 256, 200);
  assert.deepEqual([...new Set(antimeridian.map((tile) => tile.x))], [32767, 0]);

  for (const latitude of [-90, 90]) {
    const polarTiles = getMapTiles({ latitude, longitude: 0 }, 256, 200);
    assert.ok(polarTiles.length > 0);
    assert.ok(polarTiles.every((tile) => tile.y >= 0 && tile.y < 2 ** MAP_ZOOM));
  }
});

test("dragging moves the map and marker together, including across the antimeridian", () => {
  for (const origin of [
    { latitude: 37.422, longitude: -122.112 },
    { latitude: 0, longitude: 179.999 },
  ]) {
    const center = panMap(origin, 15, -100, 65);
    const marker = getMarkerOffset(center, origin, 15);
    assert.ok(Math.abs(marker.x + 100) < 1e-6);
    assert.ok(Math.abs(marker.y - 65) < 1e-6);
    assert.ok(center.longitude >= -180 && center.longitude < 180);
  }
});

test("zooming updates tile selection and scales the marker offset", () => {
  const center = { latitude: 0, longitude: 0 };
  const marker = { latitude: 0, longitude: 0.01 };
  const offset = getMarkerOffset(center, marker, 14);
  const zoomedOffset = getMarkerOffset(center, marker, 15);
  assert.ok(Math.abs(zoomedOffset.x - 2 * offset.x) < 1e-6);
  assert.ok(getMapTiles(center, 256, 200, 14).every((tile) => tile.x < 2 ** 14));
});

test("panning at the poles clamps latitude to the map bounds", () => {
  const north = panMap({ latitude: 85, longitude: 0 }, 15, 0, 100000);
  const south = panMap({ latitude: -85, longitude: 0 }, 15, 0, -100000);
  assert.ok(north.latitude <= 85.051129 && north.latitude > 85);
  assert.ok(south.latitude >= -85.051129 && south.latitude < -85);
});
