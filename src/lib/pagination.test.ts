import { act, renderHook } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { usePagination } from './pagination';

const items = Array.from({ length: 7 }, (_, index) => index + 1);

describe('usePagination', () => {
  it('entrega la primera página y el total', () => {
    const { result } = renderHook(() => usePagination(items, 3));

    expect(result.current.pageItems).toEqual([1, 2, 3]);
    expect(result.current.totalPages).toBe(3);
  });

  it('cambia de página', () => {
    const { result } = renderHook(() => usePagination(items, 3));

    act(() => result.current.setPage(3));

    expect(result.current.pageItems).toEqual([7]);
  });

  it('vuelve a la última página si la lista se acorta', () => {
    const { result, rerender } = renderHook(
      ({ list }) => usePagination(list, 3),
      { initialProps: { list: items } },
    );
    act(() => result.current.setPage(3));

    rerender({ list: items.slice(0, 4) });

    expect(result.current.page).toBe(2);
  });

  it('una lista vacía tiene una sola página', () => {
    const { result } = renderHook(() => usePagination([]));

    expect(result.current.totalPages).toBe(1);
    expect(result.current.pageItems).toEqual([]);
  });
});
