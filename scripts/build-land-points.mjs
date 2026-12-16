/**
 * Builds the dot-matrix land mask for the globe.
 *
 * Source: Natural Earth 1:110m land (public domain) via the `world-atlas` package.
 * Output: public/data/land.bin — Int16 pairs [lat*100, lon*100] for every dot on land.
 *
 * Dots are laid out in latitude rows (spacing = ROW_STEP degrees) with the number of
 * dots per row scaled by cos(lat), which gives the evenly spaced "digital" matrix look.
 *
 * Runs automatically before `dev` and `build`. Skips if the file already exists
 * (pass --force to rebuild).
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROW_STEP = 1.0; // degrees between latitude rows
const OUT = resolve(dirname(fileURLToPath(import.meta.url)), '../public/data/land.bin');

/** Split a GeoJSON object into single-polygon features with precomputed bounds. */
export function toPolygons(geojson, geoBounds) {
  const geoms = [];
  const visit = (g) => {
    if (!g) return;
    if (g.type === 'FeatureCollection') g.features.forEach((f) => visit(f.geometry));
    else if (g.type === 'Feature') visit(g.geometry);
    else if (g.type === 'GeometryCollection') g.geometries.forEach(visit);
    else if (g.type === 'Polygon') geoms.push(g.coordinates);
    else if (g.type === 'MultiPolygon') g.coordinates.forEach((c) => geoms.push(c));
  };
  visit(geojson);
  return geoms.map((coordinates) => {
    const feature = { type: 'Feature', properties: {}, geometry: { type: 'Polygon', coordinates } };
    const [[w, s], [e, n]] = geoBounds(feature);
    return { feature, w, s, e, n, wraps: w > e };
  });
}

/** Sample the latitude-row grid and keep points that fall on land. */
export function sampleLand(polygons, geoContains, rowStep = ROW_STEP) {
  const out = [];
  for (let lat = -90 + rowStep / 2; lat < 90; lat += rowStep) {
    const ring = Math.max(1, Math.round((360 / rowStep) * Math.cos((lat * Math.PI) / 180)));
    const lonStep = 360 / ring;
    // offset alternate rows by half a step for a staggered matrix
    const offset = (Math.round((lat + 90) / rowStep) % 2) * (lonStep / 2);
    for (let k = 0; k < ring; k++) {
      let lon = -180 + k * lonStep + offset;
      if (lon > 180) lon -= 360;
      for (const p of polygons) {
        if (lat < p.s - 0.01 || lat > p.n + 0.01) continue;
        const inLon = p.wraps ? lon >= p.w || lon <= p.e : lon >= p.w - 0.01 && lon <= p.e + 0.01;
        if (!inLon) continue;
        if (geoContains(p.feature, [lon, lat])) {
          out.push(lat, lon);
          break;
        }
      }
    }
  }
  return out;
}

export function encode(latLon) {
  const arr = new Int16Array(latLon.length);
  for (let i = 0; i < latLon.length; i++) arr[i] = Math.round(latLon[i] * 100);
  return arr;
}

async function main() {
  const force = process.argv.includes('--force');
  if (existsSync(OUT) && !force) {
    console.log('[land] public/data/land.bin exists — skipping (use --force to rebuild)');
    return;
  }
  const require = createRequire(import.meta.url);
  const topojson = await import('topojson-client');
  const feature = topojson.feature ?? topojson.default?.feature; // UMD/CJS or ESM build
  const { geoBounds, geoContains } = await import('d3-geo');

  let topoPath;
  try {
    topoPath = require.resolve('world-atlas/land-110m.json');
  } catch {
    topoPath = join(process.cwd(), 'node_modules/world-atlas/land-110m.json');
  }
  const topo = JSON.parse(readFileSync(topoPath, 'utf8'));
  const land = feature(topo, topo.objects.land);
  const polygons = toPolygons(land, geoBounds);

  const t0 = Date.now();
  const latLon = sampleLand(polygons, geoContains);
  const arr = encode(latLon);
  mkdirSync(dirname(OUT), { recursive: true });
  writeFileSync(OUT, Buffer.from(arr.buffer));
  console.log(
    `[land] ${arr.length / 2} land dots from ${polygons.length} polygons in ${Date.now() - t0}ms → public/data/land.bin (${(arr.byteLength / 1024).toFixed(1)} KB)`,
  );
}

// run when executed directly (robust to Windows drive-letter case and slashes)
const entry = (process.argv[1] || '').replace(/\\/g, '/').toLowerCase();
if (entry.endsWith('scripts/build-land-points.mjs') || entry.endsWith('scripts/build-land-points')) {
  main().catch((err) => {
    console.error('[land] failed:', err);
    process.exit(1);
  });
}
