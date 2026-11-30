import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach, vi } from 'vitest';
import { useAuthStore } from '@/stores/auth-store';
import { catalogStores } from '@/stores/catalog-stores';
import { useFridgeStore } from '@/stores/fridge-store';

afterEach(() => {
  cleanup();
  useAuthStore.setState({ token: null, user: null });
  for (const store of catalogStores) {
    store.setState(store.getInitialState(), true);
  }
  useFridgeStore.setState(useFridgeStore.getInitialState(), true);
  localStorage.clear();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});
