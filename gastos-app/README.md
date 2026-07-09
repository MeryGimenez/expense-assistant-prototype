# Asistente de gastos con visión artificial — versión desplegable

Trabajo Integrador Final · Diplomatura en Inteligencia Artificial (UTN BA)

Esta es la versión lista para subir a **Vercel** y tener un enlace público que funciona.
Usa **Gemini** (capa gratuita de Google) para leer los comprobantes, con la clave guardada
**del lado del servidor** (nunca queda expuesta en el navegador).

## Qué contiene

```
gastos-app/
├─ index.html        → la app (frontend, no necesita compilar)
├─ api/analizar.js   → función serverless que llama a Gemini con tu clave
├─ package.json      → configuración mínima
└─ README.md         → este archivo
```

El flujo es: la app manda la imagen a `/api/analizar`, esa función (que corre en el servidor
de Vercel) le pide a Gemini que extraiga los datos y devuelve el resultado. Así la API key
vive solo en el servidor.

---

## Paso 1 — Conseguir una API key gratis de Gemini

1. Entrá a **https://aistudio.google.com/** con tu cuenta de Google.
2. Hacé clic en **"Get API key"** (Obtener clave de API) y creá una clave nueva.
3. Copiala y guardala. **No hace falta tarjeta de crédito** y la capa gratuita no vence.

> La capa gratuita usa modelos Flash (los que necesitamos, que además leen imágenes) con
> topes de uso holgados para un TIF. Tené en cuenta que, en el plan gratuito, Google puede
> usar los datos para mejorar sus modelos: por eso conviene probar con comprobantes de
> ejemplo o propios, no con datos de terceros. (Esto está contemplado en la sección de
> ética/privacidad del documento.)

---

## Paso 2 — Subir el proyecto a Vercel

La forma más simple es a través de GitHub.

**Opción A — GitHub + Vercel (recomendada)**

1. Creá un repositorio nuevo en https://github.com y subí estos archivos
   (podés arrastrarlos con "Add file → Upload files").
2. Entrá a https://vercel.com, iniciá sesión con GitHub y hacé clic en
   **"Add New… → Project"**.
3. Importá el repositorio que acabás de crear.
4. En **Framework Preset** dejá **"Other"** (no necesita build). Hacé clic en **Deploy**.

**Opción B — Vercel CLI (sin GitHub)**

1. Instalá la herramienta: `npm i -g vercel`
2. Desde la carpeta del proyecto, ejecutá: `vercel`
3. Seguí los pasos (aceptá los valores por defecto).

---

## Paso 3 — Cargar la clave como variable de entorno

Esto es lo que mantiene la clave fuera del navegador.

1. En Vercel, abrí tu proyecto → **Settings → Environment Variables**.
2. Agregá una variable:
   - **Name:** `GEMINI_API_KEY`
   - **Value:** (pegá la clave del Paso 1)
3. Guardá y volvé a desplegar: pestaña **Deployments → … → Redeploy**
   (o `vercel --prod` si usaste la CLI).

Con la CLI también podés hacerlo por consola:
```
vercel env add GEMINI_API_KEY
```

---

## Paso 4 — Probar

Abrí la URL que te da Vercel (algo como `https://tu-proyecto.vercel.app`), subí la foto de
un comprobante y tocá **"Analizar comprobante"**. Si algo falla en la conexión, el botón
**"Probar con un ejemplo"** funciona sin conexión y sirve igual para mostrar el flujo.

---

## Notas útiles

- **Cambiar el modelo:** si Gemini devuelve un error de modelo, abrí `api/analizar.js` y cambiá
  la constante `MODELO` (por ejemplo, a `"gemini-2.0-flash"`). Los modelos disponibles y sus
  límites se ven en https://ai.google.dev/gemini-api/docs/models.
- **Costos:** mientras te mantengas en la capa gratuita, no se cobra nada. Si superás los
  topes diarios, Gemini responde con un error 429 (no te cobra); basta con esperar o reducir
  el uso.
- **La clave nunca se expone:** vive solo en la variable de entorno del servidor. Por eso no
  hay que escribirla en `index.html` ni en el código del navegador.
