# Decisiones de interpretación — Casa Umbral

| # | Decisión | Fuente |
|---|---|---|
| 1 | 15:30 y 23:00 son el cierre del servicio; última reserva = cierre − 60 min (14:30 y 22:00), configurable en `settings`. | Prompt §5.8.1 |
| 2 | Máximo de personas en la web: 12; más de 6 requiere confirmación manual (`needs_manual_review`). | Prompt §5.8.2 |
| 3 | Bloquear, editar capacidad/ambiente y unir mesas: solo Administrador general. Ambos perfiles pueden cambiar estado de mesas y registrar visitas sin reserva. | Prompt §5.8.3 |
| 4 | «Agotado por hoy» (`sold_out_on`) se restablece solo al día siguiente (hora La Paz): al leer, si `sold_out_on < today()` se trata como `disponible`. | Prompt §5.8.4 |
| 5 | Observaciones de la reserva no bloquean la confirmación automática. | Prompt §5.8.5 |
| 6 | Datos sin fuente oficial (dirección exacta, celular, redes, fotos, precios reales) son placeholders marcados `[PENDIENTE: …]` en `site.config.ts`. | Prompt §5.8.6 |
| 7 | Modo demo: robots `noindex` por defecto hasta `INDEXING=on`. | Prompt §5.8.7 |
| 8 | Stack usa npm (no pnpm): pnpm no estaba disponible en el entorno. | Fase 0 |
| 9 | Tipografía: Fraunces para títulos (serif) + Instrument Sans para cuerpo/UI, como indica el prompt §8. La skill landing-page-design sugiere una sola fuente, pero el prompt del cliente la prevalece. | Prompt §8 vs Skill B1 |
| 10 | El prompt exige Tailwind v4 CSS-first (`@theme`), no v3 con `tailwind.config.ts`. Los tokens se definen en `globals.css`. | Prompt §2 |
| 11 | Next.js 16 usa TypeScript 5.x (no 7.x que es beta). Se usa la versión que trae el template. | Fase 0 |
| 12 | Next.js 16 reemplaza `middleware.ts` por `src/proxy.ts` (export `proxy`) únicamente para refrescar cookies de sesión en `/admin/:path*`; toda autorización real se ejecuta en `guards.ts`. | Fase 2 / Next 16 |
| 13 | El menú público de `/` usa `unstable_cache` con tag `menu` (revalidación máx. 5 min) y respaldo automático a los datos `-- DEMO` de `seed.sql` cuando las variables de Supabase aún no están configuradas, garantizando renderizado HTML inmediato y build local reproducible. | Fase 4 / Demo |
| 14 | Las pruebas de disponibilidad en `tests/availability.test.ts` verifican el `seed.sql` real (38 mesas / 116 personas), la estructura de `001_core_schema.sql` y la lógica equivalente en Vitest al no haber Docker ni CLI Supabase local; la verificación directa contra Postgres queda listada para ejecutarse tras conectar el proyecto Supabase de desarrollo. | Fase 1 / 5 |
| 15 | Bundler: `next build --webpack` (Webpack) en lugar de Turbopack para producción. Turbopack v54b876b6 en Node.js 24.15.0 en Windows lanza un panic IPC (`PostCssTransformedAsset::process → evaluate_webpack_loader → node process exited`) al procesar `globals.css` vía subprocess. `--webpack` elimina ese path y compila correctamente en 18 s. `next dev` sigue usando Turbopack (compatible en modo interactivo). | Build / Node 24 incompatibilidad |
| 16 | `experimental.turbopackPluginRuntimeStrategy: 'workerThreads'` añadido a `next.config.ts` pero Next.js 16 lo deshabilita automáticamente en Node 24.15.0 (bug de teardown de native addons, ver nodejs/node#65100). No tiene efecto en la práctica; la solución real es `--webpack` en el script `build`. | Build / Node 24 |
| 17 | PostCSS: `@tailwindcss/postcss@4.3.5` + `postcss@8.5.33` + `postcss.config.mjs` creados (reemplazando `@tailwindcss/turbopack@4.3.3`). Con `--webpack`, Next.js usa este PostCSS config directamente sin spawning de subprocess IPC. | Build |
| 18 | `"type": "module"` añadido a `package.json` para silenciar el warning `MODULE_TYPELESS_PACKAGE_JSON` de Node al ejecutar scripts `.mjs`. | Fase 0 / Node |
| 19 | Navbar desktop y categorías sticky: `backdrop-blur` eliminado completamente (prompt §8: "Evita glassmorphism"). | WCAG / §8 |
| 20 | `MenuClient.tsx` ícono de destacado: `text-warn` al estar marcado como destacado; `text-stone` en estado normal. Prohibido `text-brass` en texto/icono en cualquier componente. | WCAG §8 |
