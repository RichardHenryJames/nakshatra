import { describe, expect, it } from 'vitest';
import { swipeTarget } from '../../src/platform/swipe';

describe('swiping between tabs', () => {
  it('opens the neighbour on a long or quick sideways swipe', () => {
    expect(swipeTarget(-120, 10, 400, 1, 5)).toBe(2);
    expect(swipeTarget(120, -10, 400, 1, 5)).toBe(0);
    expect(swipeTarget(-50, 5, 80, 1, 5)).toBe(2);
  });

  it('ignores short, slow or mostly vertical movement', () => {
    expect(swipeTarget(-60, 5, 400, 1, 5)).toBeNull();
    expect(swipeTarget(-30, 0, 30, 1, 5)).toBeNull();
    expect(swipeTarget(-120, 100, 200, 1, 5)).toBeNull();
  });

  it('stops at the first and last tab', () => {
    expect(swipeTarget(120, 0, 200, 0, 5)).toBeNull();
    expect(swipeTarget(-120, 0, 200, 4, 5)).toBeNull();
  });
});
