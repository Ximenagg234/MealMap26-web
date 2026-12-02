import { beforeEach, describe, expect, it } from 'vitest';
import { recipeDetail } from '@/test/fixtures';
import { useMarketStore } from './market-store';

describe('market-store', () => {
  beforeEach(() => useMarketStore.getState().clear());

  it('agrega una receta una sola vez', () => {
    useMarketStore.getState().add(recipeDetail);
    useMarketStore.getState().add(recipeDetail);

    expect(useMarketStore.getState().picks).toHaveLength(1);
  });

  it('limita adultos y niños y quita la receta', () => {
    const { add, setAdults, setChildren, remove } = useMarketStore.getState();
    add(recipeDetail);

    setAdults(99);
    expect(useMarketStore.getState().adults).toBe(20);
    setAdults(0);
    expect(useMarketStore.getState().adults).toBe(1);
    setChildren(99);
    expect(useMarketStore.getState().children).toBe(20);
    setChildren(-1);
    expect(useMarketStore.getState().children).toBe(0);

    remove(recipeDetail.id);
    expect(useMarketStore.getState().picks).toEqual([]);
  });

  it('marca y desmarca lo comprado', () => {
    const { toggleBought } = useMarketStore.getState();
    toggleBought('a:g');
    expect(useMarketStore.getState().bought).toEqual(['a:g']);
    toggleBought('a:g');
    expect(useMarketStore.getState().bought).toEqual([]);
  });
});
