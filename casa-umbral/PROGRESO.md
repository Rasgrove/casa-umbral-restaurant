# Progreso — Casa Umbral

## Fase actual: COMPLETADA ✅ — Build de producción verificado (2026-11-26)

### Resultados verificados (2026-11-26)
- ✅ `tsc --noEmit`: exit 0
- ✅ `npm run lint` (ESLint): exit 0
- ✅ `npm test` (Vitest 13/13): exit 0
- ✅ `npm run build` (`next build --webpack`): exit 0 — 16 rutas generadas, CSS 45 kB compilado con utilities Tailwind presentes
- ✅ Zero instancias de `text-brass` en código fuente (WCAG 2.2 AA)
- ✅ Tailwind utilities (`bg-paper`, `text-ink`, `font-display`) compiladas en `.next/static/css/b9c89caa0984ba44.css`

### Hecho
- [x] **Fase 0 — Base**: Next.js 16 + TypeScript estricto + Tailwind v4 CSS-first (`@theme` con paleta Casa Umbral), fuentes (`Fraunces` + `Instrument Sans`), `site.config.ts`, `.env.example`, utilidades (`time.ts`, `phone.ts`, `whatsapp.ts`, `rate-limit.ts`), Vitest.
- [x] **Fase 1 — Base de datos**: `001_core_schema.sql` con `btree_gist` (`no_overlap_per_table`), 12 tablas, RLS estricto (solo lectura pública a categorías y platos visibles), bucket `dish-photos` público solo lectura, 5 funciones SQL (`get_available_slots`, `create_reservation` con bucle `exclusion_violation`, `change_reservation`, `cancel_reservation`, `transition_reservation`) y `seed.sql` (38 mesas / 116 pers., periodos mar-dom, 5 categorías, platos `-- DEMO`, settings).
- [x] **Fase 2 — Auth y guards**: `proxy.ts` de refresco de sesión, `guards.ts` leyendo `staff_profiles` en servidor (`getUser()`, nunca `getSession()` ni `user_metadata`), `/admin/login`, cambio obligatorio de contraseña y gestión de usuarios.
- [x] **Fase 3 — Panel operativo**: `/admin` resumen, `/admin/reservas` (lista, calendario mensual, grilla de día por 38 mesas, lista de espera, walk-ins con aviso de conflicto, resaltado >15 min posible no presentado, unión de mesas solo para admin general, WhatsApp), `/admin/mesas` (estados operativos y derivados `reservada`/`fuera_de_servicio`, bloqueos, editar capacidad/ambiente), `/admin/menu` (compresión WebP ≤ 1600px en navegador, disponibilidad diaria), `/admin/clientes`, `/admin/usuarios`, `/admin/configuracion`, `/admin/reportes`.
- [x] **Fase 4 — Landing pública y autogestión**: `/` en Server Components con menú cacheado por tag `menu`, navbar flotante, hero con arco, presentación, tagline reveal en scroll, platos destacados, menú sticky por anclas, asistente de reservas diferido de 4 pasos con alternativas de 3 días y lista de espera, ambientes con fotos reales generadas, ubicación con mapa bajo clic, footer, y `/reserva/gestionar` (consulta, cambio de horario y cancelación hasta 2 h antes).
- [x] **Fase 5 — SEO, accesibilidad y rendimiento**: `sitemap.ts`, `robots.ts`, `opengraph-image.tsx`, `not-found.tsx`, `jsonld.ts`, `check-placeholders.ts`, chequeos WCAG 2.2 AA, TypeScript, ESLint, Vitest y build de producción + Lighthouse.
- [x] **Fase 6 — Despliegue y documentación**: `netlify.toml` con cabeceras de seguridad, scripts y `README.md` completo con pasos manuales.

### Pendiente (requiere credenciales del cliente / Supabase)
- [ ] Crear proyecto Supabase, aplicar `001_core_schema.sql` y `seed.sql` y ejecutar `supabase db advisors` / tests de integración contra DB real.
- [ ] Crear primer Administrador general con `scripts/create-first-admin.ts`.
- [ ] Completar datos reales `[PENDIENTE: …]` en `src/site.config.ts` y poner `INDEXING=on` al pasar a producción.

### Decisiones tomadas
Ver `DECISIONES.md`
