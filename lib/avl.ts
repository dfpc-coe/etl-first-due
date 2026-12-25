import type { Static } from '@sinclair/typebox';
import { Type } from '@sinclair/typebox';
import type { Feature } from '@tak-ps/node-cot';
import { DeviceLocation } from './firstdue.js';
import type { DeviceRecord } from './firstdue.js';
import { coordinates } from './geo.js';
import { line, remarks } from './markdown.js';
import { parseTimestamp, text } from './values.js';

export const DeviceSchema = Type.Omit(DeviceLocation, ['latitude', 'longitude']);

export type DeviceOptions = {
    staleMinutes: number;
    now?: Date;
};

/**
 * Map a single AVL device to a CoT Feature - returns null for inactive
 * devices and for devices without a verified location
 */
export function deviceFeature(device: DeviceRecord, opts: DeviceOptions): Static<typeof Feature.InputFeature> | null {
    const id = text(device.id);
    if (!id) return null;

    const status = text(device.status_code);
    if (status && status !== 'active') return null;

    const geometry = coordinates(device);
    if (!geometry) return null;

    const now = opts.now ?? new Date();
    const updated = (parseTimestamp(device.updated_at) ?? now).toISOString();

    const callsign = text(device.name) ?? `Device ${id}`;

    const metadata: Static<typeof DeviceSchema> = {
        id: device.id,
        name: text(device.name),
        type: text(device.type),
        status_code: status,
        updated_at: updated,
        responder_status: text(device.responder_status),
        responder_status_code: text(device.responder_status_code),
        responding_address: text(device.responding_address),
        responding_dispatch_place_location: text(device.responding_dispatch_place_location),
        fire_station_id: device.fire_station_id ?? null,
        fire_station_name_or_number: text(device.fire_station_name_or_number)
    };

    return {
        id: `first-due-device-${id}`,
        type: 'Feature',
        properties: {
            callsign,
            type: 'a-f-G-E-V',
            how: 'm-g',
            time: updated,
            start: updated,
            stale: new Date(now.getTime() + opts.staleMinutes * 60 * 1000).toISOString(),
            remarks: remarks([
                `Unit: ${callsign}`,
                line('Type', metadata.type),
                line('Status', metadata.responder_status ?? metadata.responder_status_code),
                line('Responding To', metadata.responding_dispatch_place_location ?? metadata.responding_address),
                line('Station', metadata.fire_station_name_or_number),
                `Updated: ${updated}`
            ]),
            metadata
        },
        geometry: {
            type: 'Point',
            coordinates: geometry
        }
    };
}
