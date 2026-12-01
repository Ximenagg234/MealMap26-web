# Despliegue

El frontend se publica en Vercel desde GitHub Actions: en cada push a `main`, el trabajo *Despliegue a Vercel* corre solo si pasan las pruebas unitarias y E2E.

```
push a main -> calidad y unitarias -> E2E -> despliegue a producción
```

## 1. API en línea

El frontend necesita la API de MealMap publicada con HTTPS. Su despliegue está descrito en el repositorio [MealMap26](https://github.com/mealmap26/MealMap26) (`docs/DESPLIEGUE.md`). Comprueba que `https://TU-API/api` abra Swagger y que el seed esté cargado.

La base PostgreSQL gratuita de Render vence a los 30 días: si la API dejó de responder, hay que crearla de nuevo, redesplegar y volver a cargar el seed.

## 2. Proyecto en Vercel

Una sola vez, desde la carpeta de este repositorio. Crea antes la cuenta en <https://vercel.com>.

```bash
npx vercel@68.0.0 login
```

```bash
npx vercel@68.0.0 link
```

El segundo comando crea el proyecto y el archivo `.vercel/project.json`, que no se versiona y contiene `orgId` y `projectId`. No actives la integración de Git de Vercel: de publicar se encarga GitHub Actions, y con ambas habría despliegues sin pruebas.

Define la URL de la API para producción (el comando la pregunta):

```bash
npx vercel@68.0.0 env add API_URL production
```

## 3. Secretos en GitHub

Crea un token en <https://vercel.com/account/tokens>. Luego guarda los tres secretos; cada comando pide el valor sin mostrarlo.

```bash
gh secret set VERCEL_TOKEN -R mealmap26/MealMap26-web
```

```bash
gh secret set VERCEL_ORG_ID -R mealmap26/MealMap26-web
```

```bash
gh secret set VERCEL_PROJECT_ID -R mealmap26/MealMap26-web
```

El token es una credencial: no va en el repositorio, en capturas ni en mensajes. Sin los tres secretos el trabajo muestra una advertencia y no publica.

## 4. Publicar y comprobar

Haz un push a `main`, o vuelve a ejecutar el último flujo desde la pestaña **Actions**. Al terminar:

1. El trabajo *Despliegue a Vercel* muestra la URL publicada.
2. El dominio de producción aparece en el panel del proyecto en Vercel.
3. En ese dominio: crear una cuenta, iniciar sesión y cerrar sesión.

## Problemas comunes

| Síntoma | Solución |
|---|---|
| Advertencia "Faltan los secretos de Vercel" | Revisa los nombres de los tres secretos |
| Error "Define API_URL" | Agrega la variable en producción (paso 2) y repite el flujo |
| "No pudimos conectar con el servidor" | La API está caída o `API_URL` es incorrecta. Si cambias la variable, vuelve a desplegar |
| La primera petición tarda cerca de un minuto | El plan gratuito de Render duerme la API; ábrela unos minutos antes |
| Vercel pide iniciar sesión antes de abrir la aplicación | El proyecto tiene activada la protección de despliegues (Vercel Authentication). En el panel: *Settings → Deployment Protection*, desactívala para Producción para que cualquiera pueda abrir la aplicación |
| Las metas no cargan y la API responde 404 en `/users/me/macros` | La API publicada es anterior a ese endpoint. Despliega primero la API (repositorio MealMap26) y después el frontend |

## Orden de publicación

El frontend de plan, metas y usuarios llama a `GET /users/me/macros`, que existe solo en las versiones nuevas de la API. Para no publicar una pantalla que falle:

1. Publica la API (MealMap26) y comprueba que `https://TU-API/api` lista `GET /users/me/macros`.
2. Después publica el frontend (push a `main`).

La lista de compras también depende de cambios de base de datos y de endpoints de la API: la columna `type` de los ingredientes, la tabla `shopping_checks` y `PATCH /meal-plan/shopping-list/bought`. Publica y migra la API antes que este frontend; si no, la lista no traerá `type` ni `bought` y marcar lo comprado responderá 404.
