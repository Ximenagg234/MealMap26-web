import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach, vi } from 'vitest';
import { useAuthStore } from '@/stores/auth-store';
import { resetCatalogStores } from '@/stores/catalog-stores';
import { useFridgeStore } from '@/stores/fridge-store';

afterEach(() => {
  cleanup();
  useAuthStore.setState({ token: null, user: null });
  resetCatalogStores();
  useFridgeStore.setState(useFridgeStore.getInitialState(), true);
  localStorage.clear();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});
