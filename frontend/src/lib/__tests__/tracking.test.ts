import assert from 'node:assert/strict';
import test from 'node:test';
import { isTerminal, routeFraction, statusAt } from '../tracking';

const t0 = new Date('2026-06-01T18:00:00Z');
const at = (sec: number) => t0.getTime() + sec * 1000;
const iso = t0.toISOString();

test('delivery milestones advance on the demo timeline', () => {
  assert.equal(statusAt(iso, 'delivery', at(0)), 'received');
  assert.equal(statusAt(iso, 'delivery', at(19)), 'received');
  assert.equal(statusAt(iso, 'delivery', at(30)), 'preparing');
  assert.equal(statusAt(iso, 'delivery', at(50)), 'in_oven');
  assert.equal(statusAt(iso, 'delivery', at(75)), 'quality_check');
  assert.equal(statusAt(iso, 'delivery', at(100)), 'out_for_delivery');
  assert.equal(statusAt(iso, 'delivery', at(500)), 'delivered');
});

test('pickup milestones use the pickup branch', () => {
  assert.equal(statusAt(iso, 'pickup', at(100)), 'ready_for_pickup');
  assert.equal(statusAt(iso, 'pickup', at(500)), 'picked_up');
});

test('vehicle waypoint jumps only at milestones', () => {
  assert.equal(routeFraction('received'), 0);
  assert.equal(routeFraction('quality_check'), 0);
  assert.equal(routeFraction('out_for_delivery'), 0.5);
  assert.equal(routeFraction('delivered'), 1);
});

test('terminal states', () => {
  assert.equal(isTerminal('delivered'), true);
  assert.equal(isTerminal('picked_up'), true);
  assert.equal(isTerminal('out_for_delivery'), false);
});
