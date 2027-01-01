import { describe, expect, it } from 'vitest';
import { act, renderHook, waitFor } from '@testing-library/react';
import { goToJam, parseHash, useHashRoute } from '.';

describe('parseHash', () => {
  it.each([
    ['', { page: 'home' }],
    ['#/', { page: 'home' }],
    ['#/jam', { page: 'jam' }],
    ['#/learn/caged-shapes', { page: 'learn', topic: 'caged-shapes' }],
    ['#/learn', { page: 'learn', topic: 'number-system' }],
    ['#/learn/', { page: 'learn', topic: 'number-system' }],
    ['#/nope', { page: 'home' }],
  ])('reads %j', (hash, route) => {
    expect(parseHash(hash)).toEqual(route);
  });
});

describe('useHashRoute', () => {
  it('follows the address', async () => {
    window.history.replaceState(null, '', '/');
    const { result } = renderHook(() => useHashRoute());
    expect(result.current).toEqual({ page: 'home' });
    act(() => goToJam());
    await waitFor(() => expect(result.current).toEqual({ page: 'jam' }));
  });
});
