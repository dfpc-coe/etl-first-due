import type { BBox, Coordinate } from '@tak-ps/etl';

function toNumber(value: unknown): number | null {
    if (value === null || value === undefined || value === '' || typeof value === 'boolean') return null;
    const num = Number(value);
    return Number.isFinite(num) ? num : null;
}

/**
 * Verified WGS84 point from the record or null - 0,0 and out of range values
 * are treated as unlocated rather than plotted
 */
export function coordinates(record: { latitude?: unknown; longitude?: unknown }): Coordinate | null {
    const lat = toNumber(record.latitude);
    const lon = toNumber(record.longitude);

    if (lat === null || lon === null) return null;
    if (lat < -90 || lat > 90 || lon < -180 || lon > 180) return null;
    if (lat === 0 && lon === 0) return null;

    return [lon, lat];
}

/**
 * Parse a Latitude,Longitude input - calls without a usable location are
 * placed here so they are still visible on the map
 */
export function parseFallback(value: string | undefined): Coordinate | null {
    if (!value) return null;

    const [lat, lon] = value.split(',').map((part) => toNumber(part.trim()));

    if (lat === null || lat === undefined || lon === null || lon === undefined) {
        console.error(`not ok - invalid FallbackCoordinates: ${value}`);
        return null;
    }

    return [lon, lat];
}

/**
 * Parse a minLon,minLat,maxLon,maxLat input - null when unset so geocoded
 * results are accepted anywhere
 */
export function parseBBox(value: string | undefined): BBox | null {
    if (!value) return null;

    const parts = value.split(',').map((part) => Number(part.trim()));
    const [minLon, minLat, maxLon, maxLat] = parts;

    if (parts.length !== 4 || parts.some((part) => !Number.isFinite(part)) || minLon > maxLon || minLat > maxLat) {
        console.error(`not ok - invalid BoundingBox: ${value}`);
        return null;
    }

    return [minLon, minLat, maxLon, maxLat];
}
