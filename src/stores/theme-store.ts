import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { applyTheme, THEME_STORAGE_KEY, type Theme } from '@/lib/theme';

type ThemeState = {
  theme: Theme;
  setTheme: (theme: Theme) => void;
};

// El tema elegido; se guarda en el navegador porque es una preferencia de este dispositivo
export const useThemeStore = create<ThemeState>()(
  persist(
    (set) => ({
      theme: 'system',

      setTheme(theme) {
        applyTheme(theme);
        set({ theme });
      },
    }),
    { name: THEME_STORAGE_KEY },
  ),
);
