# Lineamientos de desarrollo: Taller Frontend con Next.js

- **Curso:** Computación en Internet III, Universidad Icesi
- **Docente:** Gustavo Adolfo Gonzalez Medina
- **Entrega:** 1 de diciembre de 2026
- **Modalidad:** grupal (3 personas)
- **Guía visual:** `DESIGN.md`

## 1. Objetivo

Desarrollar en Next.js un frontend que consuma los servicios del taller anterior (API REST de MealMap en NestJS), cumpliendo los atributos de calidad de código.

## 2. Rúbrica y requisitos

| Criterio | Peso | Qué debe quedar demostrado |
|---|---|---|
| Funcionalidades | 25 % | Todas las funciones de MealMap disponibles desde la interfaz |
| Interfaz de usuario | 20 % | Interfaz atractiva en React; listar, crear, editar y eliminar; paginación; validación; mensajes de error sin `window.alert`; consistencia en colores, menús y campos; navegación clara |
| Pruebas | 15 % | Pruebas unitarias y E2E automatizadas |
| Gestión del estado | 10 % | Solución de estado (Context, Redux o Zustand); autenticación y autorización centralizadas; estado de los datos principales |
| Informe | 10 % | Funcionalidades y explicación de autenticación, autorización y estado. Se sube a Intu |
| Despliegue | 10 % | Aplicación en la nube y pipelines de pruebas y despliegue automático |
| Autenticación | 5 % | JWT, inicio y cierre de sesión, rutas protegidas |
| Autorización | 5 % | Al menos dos roles, permisos por rol, asignación mediante administración y elementos visibles u ocultos según el rol |

**Entrega:** código con README (ejecución y cómo probar cada funcionalidad), informe y sustentación. Se revisan los commits de cada integrante y **cualquiera debe poder sustentar cualquier parte**.

## 3. Stack propuesto

El enunciado solo exige Next.js. Lo demás es propuesta del equipo y se puede cambiar.

- Next.js (App Router) con TypeScript estricto
- Tailwind CSS con los tokens de `DESIGN.md`
- Zustand para sesión y datos
- React Hook Form y Zod para formularios
- Vitest y Testing Library (unitarias), Playwright (E2E)
- GitHub Actions y despliegue en Vercel

## 4. API que se consume

Autenticación con `Authorization: Bearer <accessToken>`. La documentación completa está en Swagger (`/api`).

| Área | Endpoints | Acceso |
|---|---|---|
| Autenticación | `POST /auth/register`, `/auth/login`, `/auth/logout`, `/auth/2fa/enable`, `/auth/2fa/verify` | Registro y login públicos |
| Usuarios | `GET /users`, `PATCH /users/:id/role` | `ADMIN` |
| Metas | `PATCH /users/me/macros` | Autenticado |
| Categorías, ingredientes y recetas | `GET` lista y detalle; `POST`, `PATCH`, `DELETE` | Lectura autenticada, escritura `ADMIN` |
| Nevera | `GET`, `POST /fridge`, `GET /fridge/suggestions`, `DELETE /fridge/:ingredientId` | `USER` |
| Plan semanal | `POST /meal-plan/generate`, `GET /meal-plan`, `GET /meal-plan/shopping-list` | `USER` |

### Cambios pendientes en la API

- Habilitar CORS para el origen del frontend (o usar un proxy desde Next.js).
- Los listados no tienen paginación y la rúbrica la pide: agregarla en la API o paginar en el cliente.
- No hay endpoint para consultar el usuario actual ni sus metas.
- No se pueden crear ni eliminar usuarios desde la API.
- El despliegue en Render debe verificarse: la base de datos gratuita tiene vencimiento.

## 5. Pantallas

| Pantalla | Rol |
|---|---|
| Bienvenida, registro e inicio de sesión (con código 2FA) | Público |
| Inicio: plan del día y resumen de macros | `USER` |
| Recetas: búsqueda, filtros, paginación y detalle | Todos |
| Nevera y sugerencias | `USER` |
| Plan semanal y lista de compras | `USER` |
| Perfil: metas de macros, activar 2FA, cerrar sesión | Todos |
| Administración: categorías, ingredientes y recetas (crear, editar, eliminar) | `ADMIN` |
| Administración: usuarios y roles | `ADMIN` |

De `DESIGN.md` se omite lo que la API no ofrece (escaneo, rachas, calorías consumidas).

## 6. Reparto propuesto

| Integrante | Parte |
|---|---|
| Ximena (va primero) | Proyecto base, tokens y componentes, navegación, cliente de la API, estado de sesión, autenticación con 2FA, rutas protegidas por rol y pipeline |
| Natalia Delgado | Recetas, nevera y administración del catálogo, con paginación |
| Juan David Calderón | Plan semanal, lista de compras, metas, administración de usuarios y despliegue |

Cada persona escribe las pruebas de lo suyo y su sección del informe y del README.

## 7. Calidad

- Un componente por responsabilidad; sin `any` ni código muerto.
- Estados de carga, vacío y error en cada pantalla.
- Accesibilidad: contraste AA, foco visible y navegación por teclado.
- Diseño móvil primero.
- Lint, build y pruebas en verde antes de cada commit.

## 8. Puntos abiertos

1. Confirmar que "el taller anterior" es la API REST y no la de GraphQL.
2. Validar con el equipo el stack y el reparto.
3. Definir quién hace los cambios pendientes en la API.
