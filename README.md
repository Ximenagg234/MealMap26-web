# MealMap Web

Frontend en Next.js de MealMap: planificación de comidas a partir de la nevera y de las metas de macros.

## Requisitos

- Node.js 24
- La API REST de MealMap en ejecución (por defecto en `http://localhost:3000`)

## Puesta en marcha

```bash
npm install
cp .env.example .env.local
npm run dev
```

La aplicación queda en `http://localhost:3001`.

## Rutas

| Ruta | Quién entra |
|---|---|
| `/`, `/login`, `/registro` | Público |
| `/inicio`, `/recetas`, `/recetas/[id]`, `/perfil` | Cualquier usuario con sesión |
| `/nevera`, `/plan` | Rol `USER` |
| `/admin/catalogo`, `/admin/usuarios` | Rol `ADMIN` |

## Cómo agregar una pantalla

1. Crea la página dentro de `src/app/(app)/`. Todo lo que esté ahí exige sesión y se muestra con el menú.
2. Si es una sección nueva, agrégala a `NAV_ITEMS` en `src/lib/navigation.ts` con los roles que pueden entrar. Las rutas hijas heredan ese permiso.
3. Para llamar a la API usa `authRequest` de `src/stores/auth-store.ts`: envía el token y cierra la sesión si la API responde 401.
4. Reutiliza los componentes de `src/components/ui` y los colores definidos en `src/app/globals.css`.

La interfaz solo oculta lo que un rol no puede usar; quien autoriza cada petición es la API.

## Recetas, nevera y catálogo

| Pantalla | Cómo probarla |
|---|---|
| `/recetas` (todos) | Busca por nombre, filtra por categoría, tiempo, calorías o proteína, y pasa de página. Abre una receta para ver sus macros por porción y sus ingredientes. |
| `/nevera` (`USER`) | Elige lo que tienes en una cuadrícula de tarjetas con ícono: toca una para ponerla en la nevera y tócala otra vez para quitarla. Puedes buscar sin importar las tildes y filtrar por Frescos, Proteínas, Lácteos y huevos, Despensa o Mi nevera. Más abajo salen las recetas que puedes cocinar; cambia "Ingredientes que pueden faltar" para ver también las que casi puedes preparar. |
| `/admin/catalogo` (`ADMIN`) | Tres pestañas: categorías, ingredientes y recetas. Cada una permite buscar, paginar, crear, editar y eliminar (con confirmación). Un nombre repetido o un ingrediente en uso muestran el error de la API. |

Para entrar como administrador usa las credenciales del seed de la API (`ADMIN_EMAIL` y `ADMIN_PASSWORD`). Un usuario nuevo tiene rol `USER`.

### Estado de los datos

- `src/stores/create-resource-store.ts` crea un store de Zustand por recurso (categorías, ingredientes, recetas) con la lista, el estado de carga (`idle`, `loading`, `ready`, `error`) y las acciones `load`, `create`, `update` y `remove`. Tras cada cambio vuelve a pedir la lista con el mismo filtro. Los stores están en `src/stores/catalog-stores.ts`.
- `src/stores/fridge-store.ts` guarda la nevera y las sugerencias.
- Las peticiones salen con `authRequest`, así que llevan el token y cierran la sesión si la API responde 401.
- La API devuelve los listados completos, así que la paginación se hace en el cliente con `usePagination` (`src/lib/pagination.ts`, 6 por página).
- Cada lista usa `DataState` para mostrar los estados de carga, error con reintento, vacío y con datos.

## Pruebas

| Comando | Qué hace | Requiere |
|---|---|---|
| `npm test` | Pruebas unitarias y de componentes (Vitest y Testing Library) | Nada |
| `npm run test:cov` | Las mismas, exigiendo 100 % de cobertura | Nada |
| `npm run test:e2e` | Pruebas de extremo a extremo (Playwright), en escritorio y móvil | La API en ejecución |

La cobertura exigida es del **100 %** en líneas, ramas, funciones y sentencias de `src/`: todo código nuevo debe llegar con sus pruebas, o el pipeline falla y no se despliega.

Antes de las pruebas E2E por primera vez, instala el navegador:

```bash
npx playwright install chromium
```

Las pruebas E2E cargan el seed y crean sus propios usuarios, así que deben usarse contra una base de desarrollo. Toman la API de `API_URL` y las credenciales de `E2E_SEED_KEY`, `E2E_ADMIN_EMAIL` y `E2E_ADMIN_PASSWORD`; sin esas variables usan los valores de ejemplo del `.env.example` de la API.

## Pipeline

`.github/workflows/ci.yml` se ejecuta en cada push y pull request:

1. **Calidad:** lint, tipos, pruebas unitarias con 100 % de cobertura y build.
2. **E2E:** solo si lo anterior pasa. Levanta PostgreSQL y la API de [MealMap26](https://github.com/mealmap26/MealMap26) y corre Playwright. Si falla, guarda el reporte como artefacto.
3. **Despliegue:** en `main`, si lo anterior pasa, publica en Vercel. Configuración en [docs/DESPLIEGUE.md](docs/DESPLIEGUE.md).

## Scripts

| Comando | Qué hace |
|---|---|
| `npm run dev` | Servidor de desarrollo |
| `npm run build` | Compilación de producción |
| `npm run start` | Sirve la compilación |
| `npm run lint` | Análisis estático |
| `npm run typecheck` | Verificación de tipos |
