// Las peticiones pasan por el proxy de Next definido en next.config.ts
const BASE_PATH = '/backend';

export class ApiError extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

export type RequestOptions = {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  body?: unknown;
  token?: string;
};

const SERVER_UNAVAILABLE =
  'No pudimos conectar con el servidor. Inténtalo de nuevo en unos segundos.';

export async function apiRequest<T>(
  path: string,
  { method = 'GET', body, token }: RequestOptions = {},
): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`${BASE_PATH}${path}`, {
      method,
      headers: {
        ...(body !== undefined && { 'Content-Type': 'application/json' }),
        ...(token && { Authorization: `Bearer ${token}` }),
      },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    throw new ApiError(0, SERVER_UNAVAILABLE);
  }

  if (!response.ok) {
    throw new ApiError(response.status, await readErrorMessage(response));
  }
  return (response.status === 204 ? undefined : await response.json()) as T;
}

// La API responde { message: string | string[] }; un 5xx puede no traer JSON
async function readErrorMessage(response: Response): Promise<string> {
  if (response.status >= 500) return SERVER_UNAVAILABLE;
  try {
    const { message } = (await response.json()) as {
      message?: string | string[];
    };
    if (Array.isArray(message)) return message.join('. ');
    return message ?? 'No pudimos completar la solicitud.';
  } catch {
    return 'No pudimos completar la solicitud.';
  }
}
