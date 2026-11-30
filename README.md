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
| `/inicio`, `/recetas`, `/perfil` | Cualquier usuario con sesión |
| `/nevera`, `/plan` | Rol `USER` |
| `/admin/catalogo`, `/admin/usuarios` | Rol `ADMIN` |

## Cómo agregar una pantalla

1. Crea la página dentro de `src/app/(app)/`. Todo lo que esté ahí exige sesión y se muestra con el menú.
2. Si es una sección nueva, agrégala a `NAV_ITEMS` en `src/lib/navigation.ts` con los roles que pueden entrar. Las rutas hijas heredan ese permiso.
3. Para llamar a la API usa `authRequest` de `src/stores/auth-store.ts`: envía el token y cierra la sesión si la API responde 401.
4. Reutiliza los componentes de `src/components/ui` y los colores definidos en `src/app/globals.css`.

La interfaz solo oculta lo que un rol no puede usar; quien autoriza cada petición es la API.

## Scripts

| Comando | Qué hace |
|---|---|
| `npm run dev` | Servidor de desarrollo |
| `npm run build` | Compilación de producción |
| `npm run start` | Sirve la compilación |
| `npm run lint` | Análisis estático |
