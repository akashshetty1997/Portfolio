import { test } from 'node:test';
import assert from 'node:assert/strict';
import { atRest, dampingRatio, median, ringAngles, springStep } from '../src/lib/motion.ts';

test('ring angles split the sweep across the two halves and clamp', () => {
  assert.deepEqual(ringAngles(0), [0, 0]);
  assert.deepEqual(ringAngles(0.25), [90, 0]);
  assert.deepEqual(ringAngles(0.75), [180, 90]);
  assert.deepEqual(ringAngles(2), [180, 180]);
});

function run(x: number, v: number, k: number, c: number) {
  let min = x;
  for (let i = 0; i < 240 * 10; i++) {
    [x, v] = springStep(x, v, k, c, 1 / 240);
    min = Math.min(min, x);
    if (atRest(x, v)) return { steps: i, min };
  }
  return { steps: Infinity, min };
}

test('a spring settles; low damping overshoots, critical damping does not', () => {
  const under = run(100, 0, 170, 8);
  const critical = run(100, 0, 400, 40);
  assert.ok(under.steps < Infinity && critical.steps < Infinity);
  assert.ok(under.min < -10, 'underdamped spring should overshoot past 0');
  assert.ok(critical.min > -1, 'critically damped spring should not overshoot');
});

test('release velocity carries the spring further before it returns', () => {
  let [x, v] = [50, 1500];
  let peak = x;
  for (let i = 0; i < 240; i++) { [x, v] = springStep(x, v, 170, 20, 1 / 240); peak = Math.max(peak, x); }
  assert.ok(peak > 80, `peak ${peak}`); // starts at 50, keeps moving out before it returns
});

test('damping ratio matches the published constants', () => {
  assert.equal(dampingRatio(400, 40), 1); // FitLens swipe-back
  assert.ok(Math.abs(dampingRatio(170, 26) - 0.997) < 0.001); // Apple Fitness pager
});

test('median of benchmark rounds', () => {
  assert.equal(median([35, 87, 82, 84, 12]), 82);
  assert.equal(median([55, 129, 138, 123, 61]), 123);
  assert.equal(median([2, 4]), 3);
});
