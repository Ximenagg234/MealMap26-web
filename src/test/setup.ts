import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach, vi } from 'vitest';
import { useAuthStore } from '@/stores/auth-store';

afterEach(() => {
  cleanup();
  useAuthStore.setState({ token: null, user: null });
  localStorage.clear();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});
