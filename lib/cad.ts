import type { Static } from '@sinclair/typebox';
import { Type } from '@sinclair/typebox';
import { EventSync } from '@tak-ps/etl';
import type { Assignee, Coordinate, SyncedCall } from '@tak-ps/etl';
import { Dispatch } from './firstdue.js';
import type { DispatchRecord } from './firstdue.js';
import { block, line, remarks } from './markdown.js';
import { parseTimestamp, text } from './values.js';

/** MIL-STD-2525E Incident symbol - the CloudTAK default for a new Event */
export const EVENT_SIDC = '10034000001100000000';

/** Where the position of a call came from */
export type LocationSource = 'cad' | 'geocoded' | 'fallback';

export const DispatchSchema = Type.Composite([
    Type.Omit(Dispatch, ['latitude', 'longitude']),
    Type.Object({
        located: Type.Boolean({ description: 'False when the call had no verified coordinates and was geocoded from its address or placed at FallbackCoordinates' })
    })
]);

export function dispatchId(dispatch: Pick<DispatchRecord, 'id'>): string | null {
    return text(dispatch.id);
}

/** Closed & cancelled calls can linger in the active feed */
export function isOpen(dispatch: Pick<DispatchRecord, 'status_code'>): boolean {
    const status = text(dispatch.status_code);
    return !status || status === 'open';
}

/** Calls that are never closed in CAD stay in the active feed indefinitely */
export function isRecent(dispatch: Pick<DispatchRecord, 'created_at'>, cutoff: Date | undefined): boolean {
    if (!cutoff) return true;
    const created = parseTimestamp(dispatch.created_at);
    return !created || created >= cutoff;
}

export function addressLine(dispatch: DispatchRecord): string | null {
    const street = [text(dispatch.address), text(dispatch.address2)].filter((part) => part !== null).join(' ');
    const parts = [street || null, text(dispatch.city), text(dispatch.state_code)].filter((part) => part !== null);
    return parts.length > 0 ? parts.join(', ') : text(dispatch.location);
}

function unitCodes(dispatch: Pick<DispatchRecord, 'unit_codes'>): Array<string> {
    return (dispatch.unit_codes ?? []).map((unit) => unit.trim()).filter(Boolean);
}

/**
 * Units dispatched to a call become Assignments on the Event - one per unit
 * code. The nested `units` array is not read, so a unit carries no status
 */
export function assignees(dispatch: Pick<DispatchRecord, 'unit_codes'>): Array<Assignee> {
    const byName = new Map<string, Assignee>();

    for (const unit of unitCodes(dispatch)) {
        const name = EventSync.clampName(unit);
        byName.set(name, { name, role: '' });
    }

    return [...byName.values()];
}

export type CallOptions = {
    /** Include the CAD dispatch message & call notes in the Event remarks - default true */
    includeNotes?: boolean;
    /** Where the geometry came from - default cad */
    source?: LocationSource;
};

/**
 * Map an active dispatch to the Event written to CloudTAK
 */
export function callOf(id: string, dispatch: DispatchRecord, geometry: Coordinate, opts: CallOptions = {}): SyncedCall {
    const includeNotes = opts.includeNotes ?? true;
    const source = opts.source ?? 'cad';

    const started = parseTimestamp(dispatch.created_at)?.toISOString();
    const xref = text(dispatch.xref_id);
    const reference = xref ?? id;
    const type = text(dispatch.type) ?? text(dispatch.incident_type_code) ?? 'Dispatch';

    const metadata: Static<typeof DispatchSchema> = {
        id: dispatch.id,
        xref_id: xref,
        type: text(dispatch.type),
        status_code: text(dispatch.status_code),
        incident_type_code: text(dispatch.incident_type_code),
        unit_codes: unitCodes(dispatch),
        created_at: started ?? null,
        place_name: text(dispatch.place_name),
        address: text(dispatch.address),
        address2: text(dispatch.address2),
        city: text(dispatch.city),
        state_code: text(dispatch.state_code),
        location: text(dispatch.location),
        message: includeNotes ? text(dispatch.message) : null,
        call_notes: includeNotes ? text(dispatch.call_notes) : null,
        cross_streets: text(dispatch.cross_streets),
        radio_channel: text(dispatch.radio_channel),
        alarm_level: text(dispatch.alarm_level),
        fire_zone: text(dispatch.fire_zone),
        fire_stations: dispatch.fire_stations ?? null,
        located: source === 'cad'
    };

    return {
        external: id,
        event: {
            name: EventSync.clampName(`${source === 'fallback' ? 'UNLOCATED - ' : ''}${type} (${reference})`),
            type: EVENT_SIDC,
            priority: 'none',
            geometry: {
                type: 'Point',
                coordinates: geometry
            },
            location: addressLine(dispatch) ?? '',
            started,
            remarks: remarks([
                `Call: ${reference}`,
                xref ? `First Due ID: ${id}` : null,
                `Type: ${type}`,
                metadata.incident_type_code !== type ? line('Incident Code', metadata.incident_type_code) : null,
                line('Status', metadata.status_code),
                line('Alarm Level', metadata.alarm_level),
                source === 'geocoded' ? 'Location: Geocoded from the address - no coordinates provided by CAD' : null,
                source === 'fallback' ? 'Location: UNVERIFIED - no coordinates provided by CAD' : null,
                line('Place', metadata.place_name),
                line('Cross Streets', metadata.cross_streets),
                line('Radio', metadata.radio_channel),
                line('Fire Zone', metadata.fire_zone),
                line('Stations', metadata.fire_stations?.join(', ')),
                block('Message', metadata.message),
                block('Call Notes', metadata.call_notes)
            ]),
            metadata
        },
        assignees: assignees(dispatch)
    };
}
