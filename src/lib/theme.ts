// El tema sigue al sistema hasta que la persona elige uno; la elección se guarda en el navegador
export const THEMES = ['system', 'light', 'dark'] as const;
export type Theme = (typeof THEMES)[number];

export const THEME_LABELS: Record<Theme, string> = {
  system: 'Sistema',
  light: 'Claro',
  dark: 'Oscuro',
};

export const THEME_STORAGE_KEY = 'mealmap-theme';

// Ante "system" se quita el atributo y mandan las preferencias del sistema (ver globals.css)
export function applyTheme(theme: Theme): void {
  if (theme === 'system') {
    document.documentElement.removeAttribute('data-theme');
  } else {
    document.documentElement.setAttribute('data-theme', theme);
  }
}

// Se ejecuta antes de pintar para que no haya un destello del tema equivocado al recargar
export const THEME_INIT_SCRIPT = `try{var t=JSON.parse(localStorage.getItem('${THEME_STORAGE_KEY}')).state.theme;if(t==='light'||t==='dark')document.documentElement.setAttribute('data-theme',t)}catch(e){}`;
