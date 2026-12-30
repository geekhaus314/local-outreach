import assert from 'node:assert/strict';
import test from 'node:test';

import {
  estimateDuration,
  estimatePrice,
  estimatorQuestions,
  primaryEstimateLine,
  scoreEstimate
} from '../src/lib/data/estimator.ts';

test('estimator keeps the four Astro questions', () => {
  assert.equal(estimatorQuestions.length, 4);
  assert.deepEqual(
    estimatorQuestions.map((question) => question.id),
    ['have', 'working', 'found', 'taking-work']
  );
});

test('no website scores a launch estimate at the published fixed price', () => {
  const totals = scoreEstimate({
    have: 'No',
    working: 'It does its job',
    found: 'Yes, I get found',
    'taking-work': 'No, it just needs to look right'
  });
  const line = primaryEstimateLine(totals);
  assert.equal(line, 'launch');
  assert.equal(estimatePrice(line), '$1,200 fixed');
  assert.equal(estimateDuration(line), '1–2 days');
});

test('a site that is not really theirs scores a rehab range', () => {
  const totals = scoreEstimate({
    have: 'Yes, but it is not really mine',
    working: 'They cannot call or book from it',
    found: 'Yes, I get found',
    'taking-work': 'No, it just needs to look right'
  });
  const line = primaryEstimateLine(totals);
  assert.equal(line, 'rehab');
  assert.equal(estimatePrice(line), '$900–$1,600');
  assert.equal(estimateDuration(line), '3–6 days');
});

test('a working site that is found and needs no systems is a no-job result', () => {
  const totals = scoreEstimate({
    have: 'Yes, and it is mine',
    working: 'It does its job',
    found: 'Yes, I get found',
    'taking-work': 'No, it just needs to look right'
  });
  assert.equal(primaryEstimateLine(totals), 'none');
  assert.equal(estimatePrice('none'), 'Nothing to do');
});
