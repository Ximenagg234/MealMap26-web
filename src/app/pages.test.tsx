import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { AppShell } from '@/components/layout/AppShell';
import { jsonResponse, mockFetch, signIn } from '@/test/helpers';
import { useAuthStore } from '@/stores/auth-store';
import HomePage from './(app)/inicio/page';
import PrivateLayout from './(app)/layout';
import ProfilePage from './(app)/perfil/page';
import CatalogAdminPage from './(app)/admin/catalogo/page';
import UsersAdminPage from './(app)/admin/usuarios/page';
import FridgePage from './(app)/nevera/page';
import MealPlanPage from './(app)/plan/page';
import RecipesPage from './(app)/recetas/page';
import LoginPage from './login/page';
import WelcomePage from './page';
import RegisterPage from './registro/page';

let pathname = '/inicio';
vi.mock('next/navigation', () => ({
  useRouter: () => ({ replace: vi.fn() }),
  usePathname: () => pathname,
}));

describe('páginas públicas', () => {
  it('la bienvenida enlaza al registro y al inicio de sesión', () => {
    render(<WelcomePage />);

    expect(screen.getByRole('link', { name: 'Crear cuenta' })).toHaveAttribute(
      'href',
      '/registro',
    );
    expect(
      screen.getByRole('link', { name: 'Iniciar sesión' }),
    ).toHaveAttribute('href', '/login');
  });

  it.each([
    ['Qué bueno verte', LoginPage],
    ['Crea tu cuenta', RegisterPage],
  ])('muestra "%s"', (title, Page) => {
    render(<Page />);

    expect(screen.getByRole('heading', { name: title })).toBeVisible();
  });
});

describe('área privada', () => {
  it('muestra el menú del rol y marca la sección actual', () => {
    pathname = '/inicio';
    signIn('USER');

    render(
      <PrivateLayout>
        <HomePage />
      </PrivateLayout>,
    );

    expect(screen.getAllByRole('link', { current: 'page' })).toHaveLength(2);
    expect(screen.queryByRole('link', { name: /Usuarios/ })).toBeNull();
  });

  it('bloquea una sección de otro rol', () => {
    pathname = '/admin/usuarios';
    signIn('USER');

    render(<AppShell>gestión</AppShell>);

    expect(screen.getByText('No tienes acceso a esta sección')).toBeVisible();
    expect(screen.queryByText('gestión')).toBeNull();
  });

  it('no muestra nada sin sesión', () => {
    const { container } = render(
      <>
        <AppShell>x</AppShell>
        <HomePage />
        <ProfilePage />
      </>,
    );

    expect(container).toBeEmptyDOMElement();
  });

  it('el perfil muestra el rol y permite cerrar sesión', async () => {
    mockFetch(jsonResponse(null, 204));
    signIn('ADMIN');
    render(<ProfilePage />);
    expect(screen.getByText('Administrador')).toBeVisible();

    await userEvent.click(
      screen.getByRole('button', { name: 'Cerrar sesión' }),
    );

    expect(useAuthStore.getState().user).toBeNull();
  });

  it.each([
    ['Recetas', RecipesPage],
    ['Nevera', FridgePage],
    ['Plan semanal', MealPlanPage],
    ['Catálogo', CatalogAdminPage],
    ['Usuarios', UsersAdminPage],
  ])('la sección %s tiene su título', (title, Page) => {
    render(<Page />);

    expect(screen.getByRole('heading', { name: title })).toBeVisible();
  });
});
