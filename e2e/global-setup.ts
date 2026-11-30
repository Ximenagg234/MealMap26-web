import { API_URL, SEED_KEY } from './support';

// Deja cargados el catálogo y el administrador (el seed no duplica datos)
export default async function globalSetup() {
  const response = await fetch(`${API_URL}/seed`, {
    method: 'POST',
    headers: { 'x-seed-key': SEED_KEY },
  }).catch(() => null);

  if (!response?.ok) {
    throw new Error(
      `No se pudo cargar el seed en ${API_URL} (${response?.status ?? 'sin conexión'}). ` +
        'Levanta la API y revisa E2E_SEED_KEY.',
    );
  }
}
