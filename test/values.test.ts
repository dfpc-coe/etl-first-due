import test from 'node:test';
import assert from 'node:assert';
import { parseTimestamp, text } from '../lib/values.js';

test('text', () => {
    assert.equal(text('  E1 '), 'E1');
    assert.equal(text(900001), '900001');
    assert.equal(text(''), null);
    assert.equal(text('   '), null);
    assert.equal(text(null), null);
    assert.equal(text(undefined), null);
    assert.equal(text(true), null);
});

test('parseTimestamp', () => {
    assert.equal(parseTimestamp('2026-09-10T20:00:00+00:00')?.toISOString(), '2026-09-10T20:00:00.000Z');
    assert.equal(parseTimestamp(null), null);
    assert.equal(parseTimestamp(''), null);
    assert.equal(parseTimestamp('not a date'), null);
});
