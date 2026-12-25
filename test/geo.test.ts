import test from 'node:test';
import assert from 'node:assert';
import { within } from '@tak-ps/etl';
import { coordinates, parseBBox, parseFallback } from '../lib/geo.js';

test('coordinates', () => {
    assert.deepEqual(coordinates({ latitude: 38.95, longitude: -105.05 }), [-105.05, 38.95]);
    assert.deepEqual(coordinates({ latitude: '38.95', longitude: '-105.05' }), [-105.05, 38.95]);
    assert.equal(coordinates({ latitude: null, longitude: null }), null);
    assert.equal(coordinates({}), null);
    assert.equal(coordinates({ latitude: 0, longitude: 0 }), null);
    assert.equal(coordinates({ latitude: 95, longitude: -105 }), null);
    assert.equal(coordinates({ latitude: 38, longitude: -181 }), null);
    assert.equal(coordinates({ latitude: 'abc', longitude: -105 }), null);
    assert.equal(coordinates({ latitude: true, longitude: -105 }), null);
});

test('parseFallback', () => {
    assert.equal(parseFallback(undefined), null);
    assert.equal(parseFallback('garbage'), null);
    assert.deepEqual(parseFallback('38.8419,-105.0522'), [-105.0522, 38.8419]);
    assert.deepEqual(parseFallback(' 38.8419 , -105.0522 '), [-105.0522, 38.8419]);
});

test('parseBBox & within', () => {
    assert.equal(parseBBox(undefined), null);
    assert.equal(parseBBox('garbage'), null);
    assert.equal(parseBBox('-104,38,-106,40'), null);

    const box = parseBBox(' -106, 38, -104, 40 ');
    assert.deepEqual(box, [-106, 38, -104, 40]);

    assert.equal(within(box, [-105, 39]), true);
    assert.equal(within(box, [-103, 39]), false);
    assert.equal(within(null, [-103, 39]), true);
});
