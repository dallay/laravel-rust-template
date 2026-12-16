# Migración de UI a Vue y shadcn-vue

Ruta: Direct inline

## Tareas

- [x] RPI-001 Configurar Vue 3, el adaptador de Inertia y shadcn-vue con Tailwind CSS 4.
- [x] RPI-002 Migrar la entrada, las páginas `Welcome` y `Error`, y la ilustración Rust a
  componentes Vue; retirar el runtime y los archivos React.
- [x] RPI-003 Alinear las instrucciones del proyecto y validar tipos, formato y build frontend.
- [x] RPI-004 Migrar de npm a pnpm y aplicar las recomendaciones oficiales de pnpm para seguridad y
  buenas prácticas en la configuración del proyecto y los flujos de CI.

## Criterios de aceptación

- Inertia mantiene los componentes de página `Welcome` y `Error` y sus props actuales.
- La bienvenida conserva su diseño y la animación interactiva de la ilustración.
- shadcn-vue queda configurado y sus componentes `Button` y `Card` se usan en la UI.
- El proyecto no conserva dependencias ni archivos fuente React sin uso.
- `pnpm types:check`, `pnpm build` y `pnpm install --frozen-lockfile` finalizan correctamente.
- `pnpm check` no reporta problemas en los archivos de esta migración; queda un archivo ajeno con
  problemas de formato.
- Las instrucciones canónicas describen Vue y shadcn-vue, no React.
- `package.json` fija pnpm; `pnpm-lock.yaml` es el único lockfile del frontend.
- CI usa la acción oficial de pnpm, instalación congelada y auditoría de todas las dependencias.
- La configuración de pnpm aplica espera de publicación, verificación estricta de confianza y
  aprobación explícita de scripts, sin exclusiones de antigüedad ni confianza.

## Evidencia

### RPI-001–RPI-003 (evidencia histórica)

- `npm run types:check`: pasó con `vue-tsc --noEmit`.
- `vp check` sobre los archivos modificados: pasó; 22 archivos formateados y 18 sin errores de lint
  ni tipos.
- `npm run check -- --no-fmt`: pasó sin warnings ni errores de lint o tipos.
- `npm run build`: pasó y generó los bundles de `Welcome` y `Error`.
- `npm run check`: solo detecta formato pendiente en
  `.agents/skills/writing-laravel-rust-apps/scripts/docs-path.mjs` y `.github/workflows/ci.yml`,
  ambos fuera del alcance.
- `npm audit --omit=dev`: cero vulnerabilidades. `npm audit` informa una vulnerabilidad moderada de
  `semver` en dependencias de desarrollo.
- `git diff --check`: pasó. Los cuatro archivos TSX originales ya no existen y no quedan referencias
  React en `resources/js/` ni en `package.json`.

### RPI-004

- `pnpm install --frozen-lockfile`: pasó con `pnpm v12.29.0`; el lockfile pasó las políticas de
  cadena de suministro.
- `pnpm peers check`: no encontró conflictos de dependencias peer.
- `pnpm types:check` y `pnpm build`: pasaron; se generaron los bundles de `Welcome` y `Error`.
- `pnpm audit --prod` y `pnpm audit`: no encontraron vulnerabilidades conocidas.
- `pnpm check`: solo detecta formato pendiente en
  `.agents/skills/writing-laravel-rust-apps/scripts/docs-path.mjs`, ajeno a esta migración.
- `pnpm-workspace.yaml` aplica una antigüedad mínima de 24 horas, falla si falta la fecha de
  publicación, bloquea degradaciones de confianza y dependencias exóticas, y restringe los scripts
  de instalación.
- Se seleccionó `@lucide/vue@1.92.0` en vez de `1.93.0`; se actualizaron `laravel-vite-plugin`,
  `vite-plus` y `undici-types` a versiones con procedencia SLSA, sin excepciones de confianza o
  antigüedad.

## Estado

Ready

## Próximo paso

Sin acciones pendientes para esta migración. `pnpm check` sigue señalando formato pendiente en
`docs-path.mjs`, fuera del alcance.

## Nota

No se pudo reflejar este documento en Engram porque no hay una herramienta Engram disponible en esta
sesión.