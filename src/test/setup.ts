import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach, vi } from 'vitest';
import { useAuthStore } from '@/stores/auth-store';
import { resetCatalogStores } from '@/stores/catalog-stores';
import { useFridgeStore } from '@/stores/fridge-store';
import { useMacrosStore } from '@/stores/macros-store';
import { useMealPlanStore } from '@/stores/meal-plan-store';
import { useShoppingListStore } from '@/stores/shopping-list-store';

afterEach(() => {
  cleanup();
  useAuthStore.setState({ token: null, user: null });
  resetCatalogStores();
  useFridgeStore.setState(useFridgeStore.getInitialState(), true);
  useMacrosStore.setState(useMacrosStore.getInitialState(), true);
  useMealPlanStore.setState(useMealPlanStore.getInitialState(), true);
  useShoppingListStore.setState(useShoppingListStore.getInitialState(), true);
  localStorage.clear();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});
