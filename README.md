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
- La API devuelve los listados completos, así que la paginación se hace en el cliente con `usePagination` (`src/lib/pagination.ts`, 6 por página y 12 en la lista de recetas).
- Cada lista usa `DataState` para mostrar los estados de carga, error con reintento, vacío y con datos.

## Plan, metas y usuarios

Esta parte necesita la API con el endpoint `GET /users/me/macros` (el repositorio [MealMap26](https://github.com/mealmap26/MealMap26) lo agregó para poder precargar las metas).

| Pantalla | Cómo probarla |
|---|---|
| `/perfil` → Metas diarias (todos) | Escribe calorías, proteína, carbohidratos y grasas y guarda. Los límites son los de la API (calorías de 500 a 10000, proteína hasta 1000, carbohidratos hasta 1500, grasas hasta 500) y deben ser enteros; un valor inválido muestra su error sin enviar nada. Al recargar la página, los campos vuelven llenos desde la API. Debajo de los campos se muestra en vivo cuántas calorías suman los macros (4 por gramo de proteína y de carbohidratos, 9 por gramo de grasa) y cómo se reparten, y avisa si se alejan de tus calorías. |
| `/plan` (`USER`) | Sin metas, la pantalla envía a `/perfil`. Con las cuatro metas, **Generar plan** arma 7 días con desayuno, almuerzo, cena y snack. Elige un día en el selector (abreviatura, número y un anillo con el avance de calorías de ese día; hoy lleva un punto), abre una receta desde su fila y revisa el resumen del día: calorías en grande con su anillo y una tarjeta con anillo por macro (proteína, carbohidratos y grasas) frente a tus metas. **Volver a generar** pide confirmación porque reemplaza el plan de la semana. |
| `/plan` → Lista de compras (`USER`) | Con plan, la segunda pestaña muestra los ingredientes de la semana agrupados por el tipo que entrega la API, con su ícono y la cantidad que calcula la API resaltada. Marca con la casilla lo que ya compraste: pasa a la sección plegable "Comprados" al instante y se guarda en el servidor (si falla, la casilla vuelve a su estado y se avisa), así que se conserva al recargar y en otros dispositivos hasta que generes un plan nuevo. La lista se vuelve a pedir cada vez que se abre, así que refleja el plan vigente. |
| `/inicio` (`USER`) | Muestra primero el avance de hoy (calorías y macros con anillos) y después las comidas de hoy en filas compactas, con un acceso al plan completo. Sin plan ofrece generarlo (o configurar las metas si faltan). El administrador solo ve los accesos a sus secciones. |
| `/admin/usuarios` (`ADMIN`) | Lista las cuentas con su inicial, el rol como etiqueta, un ícono de 2FA y su fecha de registro; la tuya lleva el chip "Tú", y arriba un contador ("Mostrando 3 de 58 cuentas"). Busca por correo, pagina de a seis y cambia el rol con **Hacer administrador** o **Quitar administrador** (con confirmación). Tu propia cuenta no se puede cambiar. El cambio se aplica cuando esa persona vuelve a iniciar sesión, porque el rol viaja en el token. |

Para probar la asignación de roles: crea una cuenta, entra como administrador, conviértela en administrador, cierra sesión y entra con la cuenta nueva; el menú ya muestra Catálogo y Usuarios.

### Estado de plan, metas y usuarios

- `src/stores/macros-store.ts`: las metas del usuario (`load` y `save`). `selectGoalsMissing` indica si ya cargaron y falta alguna, para que `/plan` y `/inicio` manden a configurarlas.
- `src/stores/meal-plan-store.ts`: el plan de la semana. Un 404 de la API significa "todavía no hay plan" y se guarda como estado listo sin plan, no como error. `generate` reemplaza el plan.
- `src/stores/shopping-list-store.ts`: la lista de compras, con la misma regla para el 404. `toggleBought` marca una línea (ingrediente y unidad) de forma optimista, la guarda con `PATCH /meal-plan/shopping-list/bought` y, si falla, la revierte y guarda el error en `toggleError`.
- `src/stores/users-store.ts`: las cuentas y el cambio de rol, que reemplaza solo la cuenta modificada con la respuesta de la API.
- Todos olvidan sus datos al volver a cargar, para no mostrar los de otra cuenta mientras llegan los nuevos, y piden con `authRequest`.

## Restricciones alimentarias

| Pantalla | Cómo probarla |
|---|---|
| `/restricciones` (`USER`) | La primera vez que una persona entra se le pregunta si sigue una dieta (sin restricción, vegetariana o vegana) y qué alérgenos evita (gluten, lactosa, huevo, frutos secos, maní, soya, pescado, mariscos y ajonjolí), con tarjetas que se tocan. También puede decir que no tiene ninguna restricción. |
| `/perfil` | La tarjeta "Mis restricciones alimentarias" muestra lo guardado y permite cambiarlo cuando quiera. |
| `/recetas` | La lista se abre con las restricciones guardadas ya aplicadas y se puede ajustar con los filtros de dieta y de "sin estos alérgenos". Cada receta muestra su etiqueta (Vegana o Vegetariana) y "Contiene: …". |
| `/admin/catalogo` (`ADMIN`) | En el formulario de ingredientes se elige su dieta y los alérgenos que contiene. |

Las restricciones guardadas también se aplican en la API: el plan semanal solo usa recetas que las respetan y las sugerencias de la nevera dejan fuera las que no. Los datos de dieta y alérgenos son aproximados: hay que revisar siempre la etiqueta del producto.

`PreferencesGate` (en el layout de las pantallas privadas) consulta las restricciones al entrar y envía a `/restricciones` a quien aún no ha respondido; el administrador no las necesita. El estado vive en `src/stores/preferences-store.ts`.

## Instalar como aplicación (PWA)

La aplicación publica un manifiesto (`src/app/manifest.ts`) y sus íconos (`public/icons`), así que se puede instalar:

- **Android (Chrome):** menú ⋮ → *Instalar aplicación*.
- **iPhone (Safari):** botón Compartir → *Agregar a pantalla de inicio*.
- **Computador (Chrome o Edge):** ícono de instalar en la barra de direcciones.

Se abre en su propia ventana, sin barra del navegador, con el color de marca. No funciona sin conexión: no hay *service worker*, porque los datos vienen de la API y dependen de la sesión.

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
