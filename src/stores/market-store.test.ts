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

  it('limita las porciones y quita la receta', () => {
    const { add, setServings, remove } = useMarketStore.getState();
    add(recipeDetail);

    setServings(recipeDetail.id, 99);
    expect(useMarketStore.getState().picks[0].servings).toBe(12);
    setServings(recipeDetail.id, 0);
    expect(useMarketStore.getState().picks[0].servings).toBe(1);
    setServings('otra', 5);
    expect(useMarketStore.getState().picks[0].servings).toBe(1);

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
