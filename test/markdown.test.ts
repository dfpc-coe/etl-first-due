import test from 'node:test';
import assert from 'node:assert';
import { block, line, remarks } from '../lib/markdown.js';

test('remarks', () => {
    assert.equal(remarks(['a', null, 'b']), 'a\nb');
    assert.equal(remarks([null]), '');
});

test('line & block', () => {
    assert.equal(line('Status', 'open'), 'Status: open');
    assert.equal(line('Status', null), null);
    assert.equal(line('Status', ''), null);
    assert.equal(block('Message', 'a\nb'), '\nMessage:\na\nb');
    assert.equal(block('Message', undefined), null);
});
