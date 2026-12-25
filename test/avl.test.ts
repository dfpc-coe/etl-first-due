import test from 'node:test';
import assert from 'node:assert';
import fs from 'node:fs';
import type { DeviceRecord } from '../lib/firstdue.js';
import { deviceFeature } from '../lib/avl.js';

const devices = JSON.parse(fs.readFileSync(new URL('./fixtures/device_locations.json', import.meta.url), 'utf8')) as Array<DeviceRecord>;

const NOW = new Date('2026-09-10T20:10:00Z');

test('deviceFeature - located device', () => {
    const feat = deviceFeature(devices[0], { staleMinutes: 10, now: NOW });

    assert.ok(feat);
    assert.equal(feat.id, 'first-due-device-1');
    assert.deepEqual(feat.geometry, { type: 'Point', coordinates: [-105.05, 38.95] });
    assert.equal(feat.properties.callsign, 'DEMO-E1');
    assert.equal(feat.properties.type, 'a-f-G-E-V');
    assert.equal(feat.properties.time, '2026-09-10T20:05:00.000Z');
    assert.equal(feat.properties.stale, '2026-09-10T20:20:00.000Z');
    assert.match(feat.properties.remarks, /Unit: DEMO-E1/);
    assert.match(feat.properties.remarks, /Type: Fire Department Engine/);
    assert.match(feat.properties.remarks, /Status: Responding/);
    assert.match(feat.properties.remarks, /Responding To: 100 Example Training Road, Example City, CO/);
    assert.match(feat.properties.remarks, /Station: Training Station 1/);
    assert.equal(feat.properties.metadata.fire_station_id, 113);
    assert.equal('latitude' in feat.properties.metadata, false);
});

test('deviceFeature - unlocated, inactive & malformed', () => {
    assert.equal(deviceFeature(devices[1], { staleMinutes: 10, now: NOW }), null);
    assert.equal(deviceFeature(devices[2], { staleMinutes: 10, now: NOW }), null);
    assert.equal(deviceFeature({ ...devices[0], id: '' }, { staleMinutes: 10, now: NOW }), null);

    // No name falls back to the device id and no updated_at falls back to now
    const feat = deviceFeature({ id: 9, latitude: 38.95, longitude: -105.05 }, { staleMinutes: 10, now: NOW });
    assert.ok(feat);
    assert.equal(feat.properties.callsign, 'Device 9');
    assert.equal(feat.properties.time, NOW.toISOString());
    assert.doesNotMatch(feat.properties.remarks, /Status/);
});
