# Casa Umbral

> Casa Umbral es un restaurante ficticio. Los datos, precios y procesos de este caso son referenciales.

Aplicación web completa (landing pública, sistema de reservas en línea y panel operativo privado) para **Casa Umbral**, restaurante de cocina contemporánea boliviana en Sopocachi, La Paz, Bolivia.

## Stack técnico

- **Next.js 16 (App Router) + TypeScript `strict`**: renderizado en servidor para el menú y SEO local, Server Actions sin exponer API pública adicional.
- **Tailwind CSS v4 (`@theme`) + `next/font` (`Fraunces` y `Instrument Sans`) + `next/image`**.
- **Supabase (Postgres + Auth + Storage)**: control atómico anti-solape con `btree_gist` (`exclude using gist`), dos perfiles administrativos, bucket `dish-photos`.
- **Zod + Vitest**: validación compartida y pruebas del motor de disponibilidad y teléfonos.
- **Netlify**: configuración lista en `netlify.toml`.

## Estructura principal

```text
casa-umbral/
├─ supabase/
│  ├─ migrations/001_core_schema.sql   # Tablas, RLS, storage dish-photos, funciones SQL
│  └─ seed.sql                         # 38 mesas (116 pers.), periodos, 5 categorías y platos -- DEMO
├─ scripts/
│  ├─ create-first-admin.ts            # Crea el primer Administrador general
│  └─ check-placeholders.ts            # Bloquea build si INDEXING=on y quedan [PENDIENTE: …]
├─ src/
│  ├─ app/
│  │  ├─ page.tsx                      # Landing pública (Server Component + asistente diferido)
│  │  ├─ reserva/gestionar/page.tsx    # Consulta, cambio y cancelación pública (noindex)
│  │  ├─ admin/login/                  # Acceso único del panel
│  │  └─ admin/(panel)/                # Resumen, reservas, mesas, menú, clientes, usuarios, config., reportes
│  ├─ actions/                         # Server Actions protegidas con Zod y guards
│  ├─ components/                      # UI con CVA, landing editorial, asistente, panel operativo
│  ├─ lib/                             # Supabase clients, guards, zona horaria America/La_Paz, E.164, rate limit
│  └─ site.config.ts                   # Configuración oficial y placeholders [PENDIENTE: …]
└─ tests/                              # Pruebas unitarias Vitest (disponibilidad y teléfonos)
```

## Datos DEMO y pendientes del cliente

Los platos y precios incluidos en `supabase/seed.sql` son referenciales (**marcados con `-- DEMO`**), coherentes con un consumo estimado de Bs 120 a Bs 180 por persona. Las fotografías locales en `public/images/` son visuales referenciales listos para reemplazarse desde el panel (`/admin/menu`).

Datos marcados como `[PENDIENTE: …]` en `src/site.config.ts`:
- Dirección exacta en Sopocachi y URL de Google Maps (`streetAddress`, `mapEmbedUrl`, `mapsDirectionsUrl`).
- Teléfono, WhatsApp (`59165655661`), correo y redes sociales reales.
- Precios, platos y fotografías definitivos cargados desde el panel.

## Instalación local

```bash
npm install
cp .env.example .env.local
```

Comandos disponibles:

```bash
npm run dev      # Servidor de desarrollo
npm run lint     # ESLint
npm test         # Pruebas unitarias (Vitest)
npm run build    # Verifica placeholders (si INDEXING=on) y compila producción
```

## Pasos manuales para puesta en marcha

1. **Crear el proyecto en Supabase** y copiar `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` y `SUPABASE_SECRET_KEY`.
2. **Aplicar esquema y semilla** ejecutando `supabase/migrations/001_core_schema.sql` y luego `supabase/seed.sql` en el SQL Editor (o mediante `supabase db push`).
3. **Configurar Auth en Supabase**:
   - Desactivar el registro público de usuarios (*Disable signups*).
   - Fijar caducidad corta del JWT (p. ej. `3600` segundos = 1 h).
   - Configurar longitud mínima de contraseña en `12` caracteres.
4. **Crear el primer Administrador general** localmente con la clave secreta:
   ```bash
   node --experimental-strip-types scripts/create-first-admin.ts
   ```
5. **Cargar variables de entorno en Netlify** (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_SECRET_KEY`, `NEXT_PUBLIC_SITE_URL`, `INDEXING=off`).
6. **Completar los datos del cliente**: reemplazar `[PENDIENTE: …]` en `src/site.config.ts`, cargar fotos y precios reales desde `/admin/menu`, y verificar Google Business Profile (consistencia NAP).
7. **Activar indexación**: cambiar `INDEXING=on` únicamente al pasar a producción real (`check-placeholders.ts` validará que no queden datos `[PENDIENTE]`).
