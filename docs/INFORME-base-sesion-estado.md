# Informe: base del proyecto, sesión, rutas por rol y despliegue

Sección del informe del taller de Next.js. Cubre la base de la aplicación, el inicio y cierre de sesión con verificación en dos pasos, las rutas protegidas por rol, el estado de la sesión y los pipelines. Es la parte sobre la que se apoyan las secciones de recetas, nevera y catálogo y de plan, metas y usuarios.

## Funcionalidades

**Bienvenida, registro e inicio de sesión (`/`, `/registro`, `/login`, públicas).** La bienvenida invita a crear una cuenta o iniciar sesión. El registro pide correo, contraseña y su confirmación; el formulario de ingreso pide correo y contraseña. Ambos validan en el cliente y, si la API responde con un error (por ejemplo, un correo ya registrado o credenciales incorrectas), muestran su mensaje en pantalla sin perder lo escrito. Quien ya tiene sesión no vuelve a estas pantallas: lo envía al inicio `GuestOnly`.

**Verificación en dos pasos.** Si la cuenta la tiene activa, la API responde que falta el código; entonces el formulario de ingreso muestra un campo de seis dígitos y reenvía el intento con `totpCode`. Desde el perfil (`/perfil`, todos los roles) se activa en dos pasos: el sistema muestra el QR y la clave para la aplicación de autenticación, y la activación se confirma escribiendo un código válido. Si la API indica que ya estaba activa (409), la tarjeta lo refleja.

**Cierre de sesión.** Desde el perfil. La sesión local se borra de inmediato, incluso si la API no responde, y se avisa a la API para que revoque el token.

**Navegación y aspecto.** Un menú lateral en escritorio y una barra inferior en móvil, ambos armados con la misma lista, que muestra solo lo que el rol puede usar. Los colores, tipografías, radios y sombras se definen una sola vez como tokens en `src/app/globals.css`, a partir de `DESIGN.md`, con tema claro y oscuro (se elige en el perfil: sistema, claro u oscuro). Los componentes reutilizables están en `src/components/ui` (botón, campo de texto, alerta, aviso flotante, cuadro de confirmación, pestañas, paginación y los estados de carga, vacío y error de `DataState`). Los formularios usan React Hook Form con esquemas de Zod (`src/lib/validation.ts`) con los mismos límites que valida la API.

## Autenticación

La API entrega un JWT al iniciar sesión. `useAuthStore` lo guarda junto con el usuario que se lee de su contenido (`readToken` obtiene identificador, correo, rol y vencimiento) y lo persiste en `localStorage` con el nombre `mealmap-session`, de modo que la sesión sobrevive a recargar la página. Leer el contenido solo sirve para pintar la interfaz: la firma la valida la API en cada petición.

- **Registro.** La API no devuelve un token al registrar, así que el store inicia sesión justo después con las mismas credenciales.
- **Rutas protegidas.** Todas las pantallas privadas viven en el grupo `(app)`, cuyo layout usa `RequireSession`. Mientras la sesión guardada no se ha leído muestra una pantalla de carga (en el servidor no hay `localStorage`, y así no parpadea el contenido). Sin sesión, redirige a `/login`.
- **Vencimiento.** `RequireSession` programa el cierre de sesión para el momento exacto en que vence el token, sin esperar a que una petición falle.
- **Peticiones.** Todas salen por `authRequest`, que agrega `Authorization: Bearer <token>` y, si la API responde 401, borra la sesión para que la guarda redirija. Ninguna pantalla maneja el token directamente.
- **Sin depender de CORS.** El navegador llama a `/backend/...` y Next reenvía la petición a la API (`rewrites` en `next.config.ts`, con la dirección en `API_URL`).

## Autorización

Hay dos roles, `USER` y `ADMIN`. `src/lib/navigation.ts` es la fuente única de qué rol entra a cada sección: de ahí salen el menú y la regla de acceso. Las rutas que no pertenecen a ninguna sección (por ejemplo, el detalle de una receta) solo exigen sesión, y las rutas hijas heredan el permiso de su sección.

`AppShell` evalúa `canAccess` en cada ruta: si alguien con un rol abre a mano una dirección de otro, ve "No tienes acceso" y no el contenido. El administrador no ve la nevera ni el plan, y el usuario no ve la administración. Esto solo controla la interfaz; la API vuelve a validar el rol en cada petición, así que quien fuerce una llamada recibe un 403. Asignar un rol es una función de administración: solo `ADMIN` entra a `/admin/usuarios` y cambia roles (se describe en la sección de usuarios).

## Gestión del estado

Se usa Zustand, con tres capas:

- **Sesión** (`useAuthStore`): token y usuario, con persistencia, y las acciones `login`, `register` y `logout`. Es el único lugar donde se lee el token.
- **Datos del servidor**: un store por recurso con el mismo patrón (`items`, `status`, `error` y acciones), descrito en las secciones de catálogo, nevera, plan y usuarios.
- **Preferencia del dispositivo** (`useThemeStore`): el tema, guardado en el navegador porque no pertenece a la cuenta.

La paginación, la búsqueda y la pestaña elegida son estado local de cada pantalla. Los stores olvidan sus datos al volver a cargar para no mostrar los de otra cuenta.

## Pruebas

- **Unitarias (Vitest y Testing Library):** el store de sesión (inicio, registro, cierre aunque la API falle, 401), la lectura del token, la navegación por rol, los esquemas de validación, `RequireSession` y `GuestOnly`, los formularios de ingreso y registro (con el caso del código de dos pasos), el perfil y los componentes de la interfaz.
- **E2E (Playwright, escritorio y móvil, API real):** crear una cuenta desde la bienvenida; credenciales incorrectas; iniciar sesión, conservarla al recargar y cerrarla; el código de dos pasos al ingresar y su activación desde el perfil; y los permisos: sin sesión cada ruta privada lleva al ingreso, el usuario no abre la administración y el administrador ve la gestión y no la nevera.
- El proyecto exige **100 % de cobertura** en el código de `src/`.

## Pipeline y despliegue

`.github/workflows/ci.yml` corre en cada push y pull request: lint, tipos, pruebas unitarias con cobertura y build; luego las pruebas E2E contra la API real con una base PostgreSQL vacía; y, solo en `main` y si todo pasa, el despliegue a producción en Vercel. La aplicación publicada es https://mealmap26-web.vercel.app y la guía de publicación está en `docs/DESPLIEGUE.md`.

## Decisiones

- **El token vive en `localStorage`.** Es lo más simple para una aplicación que consume una API externa y permite conservar la sesión al recargar. Su riesgo es que un script malicioso podría leerlo; se mitiga porque React escapa el contenido, no se usa HTML sin escapar y el token vence en una hora.
- **Un proxy de Next en lugar de CORS.** El navegador solo habla con el mismo origen, así que la API no tiene que conocer la dirección del frontend y se evita una configuración que varía entre entornos.
- **Una sola lista de secciones.** Menú, permisos y rutas hijas salen de `NAV_ITEMS`; agregar una pantalla con su rol es una entrada nueva, no cambios en varios sitios.
- **El rol del token solo adorna la interfaz.** Si el token se manipula, la API lo rechaza por la firma; si cambia el rol de la cuenta, el efecto llega con el siguiente inicio de sesión, y la pantalla de usuarios lo avisa.
- **Cerrar la sesión aunque la API falle.** Para el usuario lo importante es salir; revocar el token en el servidor es un efecto adicional y no bloquea.
