import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach, vi } from 'vitest';
import { useAuthStore } from '@/stores/auth-store';
import { resetCatalogStores } from '@/stores/catalog-stores';
import { useFridgeStore } from '@/stores/fridge-store';
import { useMacrosStore } from '@/stores/macros-store';
import { useMealPlanStore } from '@/stores/meal-plan-store';
import { resetRecipeList } from '@/stores/recipe-list-store';
import { useThemeStore } from '@/stores/theme-store';
import { useShoppingListStore } from '@/stores/shopping-list-store';
import { useUsersStore } from '@/stores/users-store';

afterEach(() => {
  cleanup();
  useAuthStore.setState({ token: null, user: null });
  resetCatalogStores();
  resetRecipeList();
  useFridgeStore.setState(useFridgeStore.getInitialState(), true);
  useMacrosStore.setState(useMacrosStore.getInitialState(), true);
  useMealPlanStore.setState(useMealPlanStore.getInitialState(), true);
  useShoppingListStore.setState(useShoppingListStore.getInitialState(), true);
  useUsersStore.setState(useUsersStore.getInitialState(), true);
  useThemeStore.setState(useThemeStore.getInitialState(), true);
  document.documentElement.removeAttribute('data-theme');
  localStorage.clear();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});
