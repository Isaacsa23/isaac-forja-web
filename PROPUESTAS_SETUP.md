# Configuración del Sistema de Propuestas y Cotizaciones (Cloudflare Pages)

Este proyecto utiliza **Cloudflare Pages Functions** (`functions/`) y **Cloudflare KV** para servir de forma segura:

- `/admin` — Panel privado protegido en servidor contra `ADMIN_SECRET`.
- `/p/:slug` — Vista pública no indexable (`noindex, nofollow`) con Diagnóstico + Cotización Formal exportable a PDF limpio.
- `/api/auth/login` y `/api/auth/logout` — Emisión y cierre de cookie `HttpOnly; Secure; SameSite=Strict` firmada con HMAC-SHA256.
- `/api/proposals` y `/api/proposals/:slug` — API CRUD autenticada y validada en servidor.

---

## 1. Binding de Cloudflare requerido (KV)

1. En el panel de **Cloudflare Dashboard**, ve a **Workers & Pages → KV** y crea un namespace nuevo (por ejemplo: `isaac-forja-proposals`).
2. Ve a tu proyecto en **Workers & Pages → (tu sitio) → Settings → Functions → KV namespace bindings**.
3. Agrega el binding:
   - **Variable name:** `PROPOSALS_KV`
   - **KV namespace:** `isaac-forja-proposals`
4. Configúralo tanto para **Production** como para **Preview** (opcional si usas previews).

---

## 2. Variable de entorno secreta requerida

1. Ve a **Settings → Environment variables**.
2. Agrega una variable de tipo **Secret (Encrypt)**:
   - **Variable name:** `ADMIN_SECRET`
   - **Value:** una clave larga y aleatoria (ej. 32+ caracteres generados con un gestor de contraseñas o `openssl rand -base64 32`).
3. **Nunca** guardes `ADMIN_SECRET` en el repositorio, en archivos `.js` del cliente ni en archivos `.env` subidos a Git.

---

## 3. Protección adicional recomendada con Cloudflare Access (Zero Trust)

Para una doble capa de seguridad (SSO / código por correo antes incluso de llegar a la función `/admin`):

1. Entra a **Cloudflare Zero Trust → Access → Applications → Add an application → Self-hosted**.
2. Configura:
   - **Application name:** `ISAAC FORJA Admin Propuestas`
   - **Session duration:** `24 hours`
   - **Application domain:** `tudominio.com` y **Path:** `/admin`
   - (Opcional pero recomendado) Crea una segunda ruta o aplicación para `/api/proposals` y `/api/auth`.
3. Define una política **Allow** con regla **Emails** igual a tu correo personal.
4. Deja **pública** la ruta `/p/*` para que tus clientes puedan abrir su enlace único sin iniciar sesión.

---

## 4. Seguimiento GTM / GA4 (`GTM-T7LLQ5XN`)

En `/p/:slug`, `js/proposal.js` empuja automáticamente al `dataLayer`:

- `view_proposal` con parámetro `proposal_slug` al cargar la propuesta.
- `download_quote_pdf` con parámetro `proposal_slug` al hacer clic en **"Descargar Cotización (PDF)"**.

En Google Tag Manager (`GTM-T7LLQ5XN`), crea una **Data Layer Variable** llamada `proposal_slug` y dos triggers de tipo **Custom Event** para `view_proposal` y `download_quote_pdf` conectados a tus etiquetas de GA4.

---

## 5. Prueba local opcional (Wrangler)

Si quieres probar las Functions localmente antes de hacer deploy:

```bash
npx wrangler pages dev . --kv PROPOSALS_KV --binding ADMIN_SECRET="clave-solo-local"
```

Luego abre:
- `http://localhost:8788/admin`
- `http://localhost:8788/p/tu-slug`
