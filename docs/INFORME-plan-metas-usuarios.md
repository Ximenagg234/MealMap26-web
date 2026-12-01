# Informe: plan semanal, metas y administración de usuarios

Sección del informe del taller de Next.js. Cubre las pantallas del plan semanal, la lista de compras, las metas de macros, el resumen del inicio y la administración de usuarios, y cómo usan la autenticación, la autorización y el estado.

## Funcionalidades

**Metas de macros (`/perfil`, todos los roles).** Un formulario con las cuatro metas diarias: calorías, proteína, carbohidratos y grasas. Valida en el cliente con los mismos límites que la API (calorías de 500 a 10000, proteína hasta 1000, carbohidratos hasta 1500 y grasas hasta 500, todos enteros) y muestra el error de cada campo sin enviar nada. Al guardar confirma con un aviso en pantalla, y si la API rechaza el valor muestra su mensaje sin perder lo escrito. Los campos se llenan con las metas guardadas, que se leen con `GET /users/me/macros`, un endpoint que se agregó al backend para esto. Debajo de los campos se muestra en vivo cuántas calorías suman los macros y cómo se reparten, y se avisa si se alejan de las calorías escritas.

**Plan semanal (`/plan`, rol `USER`).** Si el usuario aún no tiene plan, la pantalla lo invita a generarlo. Si faltan las metas, en lugar del botón ofrece un enlace a `/perfil`, porque la API no arma el plan sin las cuatro. Con plan, muestra un selector de días de lunes a domingo (abreviatura, número y un anillo con el avance de calorías; el de hoy lleva un punto y es el que aparece elegido al entrar), las cuatro comidas del día en filas compactas (calorías y los macros como P, C y G con un punto de color, cada una con enlace al detalle de la receta) y el resumen del día: calorías en grande con su anillo y una tarjeta con anillo por macro frente a las metas. **Volver a generar** pide confirmación en un cuadro propio, sin `window.confirm`, porque reemplaza el plan de la semana.

**Lista de compras (`/plan`, segunda pestaña).** Muestra los ingredientes de la semana agrupados por tipo, cada uno con su ícono y la cantidad que calcula la API resaltada ("1,06 kg de pechuga de pollo"). Una casilla permite marcar lo comprado, que pasa a una sección plegable "Comprados"; se guarda en la API (la casilla responde al instante y, si el servidor falla, vuelve a su estado y se muestra el error), de modo que sobrevive a recargar y a cambiar de dispositivo. La lista se vuelve a pedir cada vez que se abre la pestaña, de modo que siempre corresponde al plan vigente.

**Inicio (`/inicio`).** Para el usuario, primero el avance de hoy frente a sus metas y después las comidas de hoy, con un acceso al plan completo; si no hay plan, ofrece generarlo o configurar las metas. El administrador sigue viendo solo los accesos a sus secciones.

**Usuarios (`/admin/usuarios`, rol `ADMIN`).** Lista las cuentas con su inicial, su correo, el rol como etiqueta, un ícono que indica la verificación en dos pasos y la fecha de registro; la propia cuenta lleva el chip "Tú". Arriba hay un contador de cuentas mostradas frente al total. Se busca por correo y se pagina de a seis. Cada cuenta ofrece **Hacer administrador** o **Quitar administrador**, con confirmación; la propia cuenta aparece deshabilitada con la explicación. Al terminar, un aviso recuerda que la persona verá el cambio cuando vuelva a iniciar sesión. Los errores de la API (por ejemplo, un usuario que ya no existe) se muestran en pantalla.

Todas las listas tienen estado de carga, error con botón para reintentar, vacío y con datos (`DataState`).

## Autenticación

Las pantallas están dentro del grupo `(app)`, cuyo layout usa `RequireSession`: sin sesión redirige al inicio de sesión. Todas las peticiones salen por `authRequest`, que agrega `Authorization: Bearer <token>` y, si la API responde 401, borra la sesión para que la guarda redirija. Ninguna pantalla maneja el token directamente.

## Autorización

`src/lib/navigation.ts` sigue siendo la fuente única de qué rol entra a cada sección: `/plan` para `USER` y `/admin/usuarios` para `ADMIN`, y el menú se arma con esa lista. `/inicio` muestra el resumen del día solo si el rol es `USER`; el administrador no lo pide. Esto solo oculta la interfaz: la API vuelve a validar el rol en cada petición, así que un usuario que fuerce una llamada recibe un 403.

La **asignación de roles** es el mecanismo de administración que pide el taller: solo `ADMIN` llega a `/admin/usuarios` y solo `ADMIN` puede llamar a `PATCH /users/:id/role`. El rol viaja dentro del token, así que el cambio aplica en el siguiente inicio de sesión de la persona; la pantalla lo avisa. La API impide que el administrador cambie su propio rol (para que el sistema no se quede sin administradores) y la interfaz lo refleja deshabilitando esa acción.

## Gestión del estado

Se usa Zustand, con la misma forma que el resto del proyecto (`status`, `error` y acciones).

- `useMacrosStore`: las metas del usuario. `selectGoalsMissing` es un selector que indica si ya cargaron y falta alguna; lo usan `/plan` y `/inicio` para enviar a configurarlas.
- `useMealPlanStore`: el plan de la semana. El 404 que responde la API cuando todavía no hay plan se guarda como "listo y sin plan", no como error; así la pantalla distingue "no hay plan" de "falló la petición".
- `useShoppingListStore`: la lista de compras, con la misma regla para el 404. `toggleBought` marca de forma optimista una línea (ingrediente y unidad), la guarda en la API y, si falla, la revierte y deja el error en `toggleError`.
- `useUsersStore`: las cuentas. Al cambiar un rol reemplaza solo esa cuenta con la respuesta de la API.
- Cada store olvida sus datos al volver a cargar, para no mostrar los de otra cuenta mientras llegan los nuevos. Las acciones que modifican (`save`, `generate`, `changeRole`) lanzan el error para que la pantalla lo muestre sin perder lo escrito.
- La sesión sigue en `useAuthStore`; la pestaña elegida, la búsqueda y la página son estado local de cada pantalla.

## Pruebas

- **Unitarias (Vitest y Testing Library):** utilidades del plan, validación de las metas, los cuatro stores, los componentes del plan (selector de días, comidas, totales, resumen de hoy, lista de compras, fila de usuario, pestañas) y las pantallas completas con la API simulada, incluidos el 404 sin plan, los errores de la API y el reintento. El proyecto exige 100 % de cobertura.
- **E2E (Playwright, escritorio y móvil, API real):** sin metas, el inicio y el plan envían a configurarlas; guardar las metas (con su error de validación y su recarga desde la API), generar el plan, recorrer los días, abrir la lista de compras y volver a generar con confirmación; y, como administrador, cambiar el rol de un usuario y comprobar que al volver a entrar ve el menú del nuevo rol, y que no puede cambiar el propio.

## Decisiones

- **Un endpoint nuevo en la API.** La API permitía guardar las metas pero no consultarlas. Se agregó `GET /users/me/macros` (con pruebas, Postman y README) en lugar de guardar la última respuesta en el navegador, que habría dejado el formulario desactualizado si las metas cambiaban desde otro dispositivo.
- **Las metas incompletas se detectan antes de llamar a la API.** El mensaje de error de la API al generar sin metas menciona un endpoint, poco útil para quien usa la aplicación; por eso la pantalla muestra su propio texto con un enlace a `/perfil`. Si las metas no se pudieron leer, se deja que decida la API.
- **Un componente de pestañas compartido.** `TabBar` reemplaza el marcado que el catálogo tenía en línea y lo usa también el plan; el catálogo conserva exactamente el mismo comportamiento.
- **Paginación y búsqueda en el cliente** en la lista de usuarios, igual que en el catálogo, porque la API devuelve el listado completo.
- **Alternar el rol en vez de elegirlo.** Con solo dos roles, la acción es pasar al otro; si algún día hay más, esa decisión se cambia en un solo lugar (`otherRole`).
- **Anillos, colores de macros y filas compactas.** Se tomó de las aplicaciones de nutrición (por ejemplo, Cal AI) lo que cabe en nuestra paleta: un anillo de avance por día y por macro, un color fijo por macro (proteína en frambuesa, carbohidratos en ámbar y grasas en lima) y filas compactas en lugar de tarjetas altas. No se copiaron las fotos ni los fondos de color, porque la API no entrega imágenes y el diseño oscuro con lima se mantiene.
- **Lo comprado y el tipo de cada ingrediente viven en la API.** Antes lo comprado se guardaba en el navegador y el grupo se deducía del nombre; eso no viajaba entre dispositivos y clasificaba mal algunos ingredientes. Ahora la lista trae `type` y `bought` por línea, `PATCH /meal-plan/shopping-list/bought` guarda la marca (se borra al generar un plan nuevo) y el administrador elige el tipo al crear o editar un ingrediente. Del nombre solo se sigue deduciendo el ícono.
- **Una estimación en vez de un error.** Las calorías no tienen que ser exactamente la suma de los macros, así que cuando no cuadran (más de un 10 %) el formulario solo avisa y deja guardar.
