import { describe, expect, it } from 'vitest';
import { chicken } from '@/test/fixtures';
import { groupByAisle, type MarketItem } from './market';

describe('pasillos del mercado', () => {
  it('agrupa por tipo y deja aparte lo desconocido', () => {
    const item = (ingredientId: string) => ({ ingredientId }) as MarketItem;
    const aisles = groupByAisle([item(chicken.id), item('otro')], [chicken]);
    expect(aisles).toHaveLength(2);
    expect(aisles[1].title).toBe('Otros');
  });
});
