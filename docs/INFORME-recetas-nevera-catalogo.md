# Informe: recetas, nevera y administración del catálogo

Sección del informe del taller de Next.js. Cubre las pantallas de recetas, nevera y catálogo, y cómo usan la autenticación, la autorización y el estado.

## Funcionalidades

**Recetas (`/recetas`, todos los roles).** Lista con búsqueda por nombre y filtros por categoría, tiempo máximo, calorías máximas y proteína mínima. Los filtros se envían a la API como parámetros de consulta. Los resultados se paginan de a 6. Cada tarjeta lleva a `/recetas/[id]`, con la descripción, el tiempo, las porciones, los macros por porción y los ingredientes con su cantidad y unidad.

**Nevera (`/nevera`, rol `USER`).** El usuario elige lo que tiene en una cuadrícula de tarjetas con ícono (`IngredientPicker`): al tocar una tarjeta el ingrediente entra a la nevera y queda marcado, y al tocarla de nuevo sale. Hay un buscador que ignora las tildes y filtros por tipo (Frescos, Proteínas, Lácteos y huevos, Despensa y Mi nevera). La API entrega el tipo de cada ingrediente (`type`), pero no su imagen, así que el ícono se deduce del nombre (`src/lib/ingredient-visuals.ts`). Debajo aparecen las recetas sugeridas: las que puede preparar ya, y, si elige cuántos ingredientes pueden faltar (0 a 5), las que casi puede preparar con la lista de lo que falta.

**Catálogo (`/admin/catalogo`, rol `ADMIN`).** Tres pestañas (categorías, ingredientes y recetas) con la misma mecánica: buscar, paginar, crear, editar y eliminar. El borrado pide confirmación en un cuadro propio, sin `window.alert` ni `window.confirm`. Los formularios validan en el cliente con los mismos límites que la API (por ejemplo, 900 como máximo por cada 100 g en los macros). El formulario de receta permite agregar y quitar líneas de ingrediente, y rechaza ingredientes repetidos. Cuando la API responde con un error (nombre repetido, ingrediente en uso) el mensaje aparece en la pantalla sin perder lo escrito.

Todas las listas tienen estado de carga, error con botón para reintentar, vacío y con datos (`src/components/ui/DataState.tsx`).

## Autenticación

Las tres pantallas están dentro del grupo `(app)`, cuyo layout usa `RequireSession`: sin sesión redirige al inicio de sesión. Todas las peticiones salen por `authRequest`, que agrega `Authorization: Bearer <token>` y, si la API responde 401, borra la sesión para que la guarda redirija. Ninguna pantalla maneja el token directamente.

## Autorización

`src/lib/navigation.ts` es la fuente única de qué rol entra a cada sección: `/recetas` para todos, `/nevera` para `USER` y `/admin/catalogo` para `ADMIN`. El menú se arma con esa lista y `AppShell` muestra "No tienes acceso" si alguien abre a mano una ruta de otro rol. Esto solo oculta la interfaz; la API vuelve a validar el rol en cada petición (`@Roles`), y por eso un usuario que fuerce una llamada recibe un 403.

## Gestión del estado

Se usa Zustand.

- `createResourceStore` (`src/stores/create-resource-store.ts`) genera un store por recurso con `items`, `status`, `error`, `query` y las acciones `load`, `create`, `update` y `remove`. Tras cada cambio vuelve a pedir la lista con el último filtro, de modo que la pantalla siempre refleja lo que tiene el servidor. Si llega una respuesta vieja después de pedir otro filtro, se descarta.
- `useCategoriesStore`, `useIngredientsStore` y `useRecipesStore` son instancias de esa fábrica. Los comparten las pantallas: por ejemplo, el filtro de recetas y el formulario del catálogo usan las mismas categorías.
- `useFridgeStore` guarda la nevera y las sugerencias, cada una con su propio estado de carga.
- La sesión (token y usuario) está en `useAuthStore`, y la paginación es un estado local de cada lista (`usePagination`).

## Pruebas

- **Unitarias (Vitest y Testing Library):** stores, paginación, utilidades, componentes de interfaz y las pantallas completas con la API simulada. El proyecto exige 100 % de cobertura.
- **E2E (Playwright, escritorio y móvil, API real):** buscar y abrir una receta, paginar, llenar la nevera y recibir la sugerencia, y crear, editar y eliminar categorías, ingredientes y recetas como administrador.

## Decisiones

- **Paginación en el cliente.** La API devuelve los listados completos y no tiene paginación; con el volumen del catálogo es suficiente y evita cambiar el back.
- **Un componente de panel para las tres pestañas** (`CrudPanel`): una sola implementación de lista, búsqueda, paginación, borrado y mensajes, y un formulario por recurso.
