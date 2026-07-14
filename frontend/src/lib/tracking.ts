import type { FulfillmentType, OrderStatus } from '../types/domain';

// Milestone engine (pure, unit-tested).
// DEMO TIMELINE: milestones advance on an accelerated mock clock derived from
// order.createdAt so progress is deterministic and survives app restarts.
// A real kitchen/driver feed replaces statusAt() behind the same shape.

export interface Milestone {
  status: OrderStatus;
  atSec: number;
}

export const DEMO_TIMELINE: Record<FulfillmentType, Milestone[]> = {
  delivery: [
    { status: 'received', atSec: 0 },
    { status: 'preparing', atSec: 20 },
    { status: 'in_oven', atSec: 45 },
    { status: 'quality_check', atSec: 70 },
    { status: 'out_for_delivery', atSec: 90 },
    { status: 'delivered', atSec: 150 },
  ],
  pickup: [
    { status: 'received', atSec: 0 },
    { status: 'preparing', atSec: 20 },
    { status: 'in_oven', atSec: 45 },
    { status: 'quality_check', atSec: 70 },
    { status: 'ready_for_pickup', atSec: 90 },
    { status: 'picked_up', atSec: 150 },
  ],
};

export function statusAt(createdAtIso: string, fulfillment: FulfillmentType, nowMs: number): OrderStatus {
  const elapsedSec = (nowMs - new Date(createdAtIso).getTime()) / 1000;
  const timeline = DEMO_TIMELINE[fulfillment];
  let current: OrderStatus = timeline[0].status;
  for (const m of timeline) {
    if (elapsedSec >= m.atSec) current = m.status;
  }
  return current;
}

export function milestoneTimeIso(createdAtIso: string, atSec: number): string {
  return new Date(new Date(createdAtIso).getTime() + atSec * 1000).toISOString();
}

export function isTerminal(status: OrderStatus): boolean {
  return status === 'delivered' || status === 'picked_up';
}

// Schematic route position: the vehicle marker JUMPS to fixed waypoints only
// when a milestone fires — never a simulated live GPS position.
export function routeFraction(status: OrderStatus): number {
  if (status === 'out_for_delivery') return 0.5;
  if (status === 'delivered') return 1;
  return 0;
}

export interface StatusMeta {
  label: string;
  icon: string;
  blurb: string;
}

export const STATUS_META: Record<OrderStatus, StatusMeta> = {
  received: { label: 'Order Received', icon: 'receipt', blurb: 'The kitchen has your order.' },
  preparing: { label: 'Preparing', icon: 'restaurant', blurb: 'Hand-stretching dough and prepping toppings.' },
  in_oven: { label: 'In the Oven', icon: 'flame', blurb: 'Baking at full blast.' },
  quality_check: { label: 'Quality Check', icon: 'checkmark-done', blurb: 'A last look before it leaves the kitchen.' },
  out_for_delivery: { label: 'Out for Delivery', icon: 'car', blurb: 'Your order is on its way.' },
  ready_for_pickup: { label: 'Ready for Pickup', icon: 'bag-check', blurb: 'Come and get it — it’s hot.' },
  delivered: { label: 'Delivered', icon: 'home', blurb: 'Buon appetito!' },
  picked_up: { label: 'Picked Up', icon: 'checkmark-circle', blurb: 'Buon appetito!' },
};

export const MILESTONE_MESSAGES: Partial<Record<OrderStatus, { title: string; body: string }>> = {
  preparing: { title: "Pietro's Pizzeria", body: 'The kitchen is preparing your order.' },
  in_oven: { title: "Pietro's Pizzeria", body: 'Your order is in the oven!' },
  quality_check: { title: "Pietro's Pizzeria", body: 'Quality check — almost ready.' },
  out_for_delivery: { title: "Pietro's Pizzeria", body: 'Your order is out for delivery!' },
  ready_for_pickup: { title: "Pietro's Pizzeria", body: 'Your order is ready for pickup!' },
  delivered: { title: "Pietro's Pizzeria", body: 'Delivered. Buon appetito!' },
  picked_up: { title: "Pietro's Pizzeria", body: 'Order picked up. Buon appetito!' },
};
