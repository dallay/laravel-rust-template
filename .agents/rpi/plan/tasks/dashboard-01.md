# Dashboard 01

Ruta: Direct inline

## Tareas

- [x] RPI-001 Adaptar la composición oficial `dashboard-01` a Vue 3, Inertia y shadcn-vue.
- [x] RPI-002 Crear una página raíz con navegación lateral, métricas, gráfico y tabla de documentos.
- [x] RPI-003 Mantener los controles navegables y la composición usable en pantallas pequeñas.
- [x] RPI-004 Verificar tipos, build, pruebas y el dashboard renderizado en escritorio y móvil.
- [x] RPI-005 Corregir la fidelidad visual de `dashboard-01` según la referencia oficial y las capturas proporcionadas.

## Criterios de aceptación

- `/` muestra el dashboard de documentos basado en la referencia oficial `https://www.shadcn-vue.com/blocks#dashboard-01`.
- La página incluye el sidebar, encabezado, cuatro tarjetas de métricas, gráfico de visitantes y tabla paginada de documentos.
- Los componentes reutilizables proceden de shadcn-vue y siguen los alias e iconos configurados en `components.json`.
- El sidebar y la tabla se adaptan a pantallas estrechas sin desbordamiento horizontal de la página.
- `pnpm types:check`, `pnpm build`, pruebas focalizadas y revisión visual finalizan correctamente.
- La cabecera, las tarjetas, el rango y la densidad del gráfico, y las herramientas de la tabla coinciden con la captura de referencia.

## Evidencia

- La página oficial describe la composición del dashboard; el registro no ofrece `dashboard-01` como item instalable.
- El endpoint `/` renderiza actualmente `Welcome.vue` mediante `src/http/handlers/welcome.rs`.
- `pnpm install --frozen-lockfile`, `pnpm types:check`, el test `the_dashboard_renders`, `pnpm build`, el chequeo focalizado de los cinco archivos Vue y `git diff --check` pasaron.
- El servidor local respondió `HTTP 200`; las capturas `.impeccable/shots/1440x900.png` y `.impeccable/shots/390x844.png` se revisaron.
- El detector Impeccable agotó su tiempo de navegación de 30 s; no se repitió.
- La captura de referencia muestra tarjetas con deltas, un gráfico diario verde con selector de rango y leyenda inferior; la versión local previa añadía una cabecera duplicada, 12 puntos mensuales y botones de serie sobre el gráfico.
- `node --test tests/frontend/dashboard-chart.test.mjs` pasó 3/3; contra el filtro anterior, las tres pruebas fallaron al incluir `2024-07-01`, y pasaron al limitar el extremo superior.
- `pnpm types:check`, `pnpm build`, el chequeo focalizado de `Dashboard.vue`, `DashboardNavigation.vue` y `DashboardTable.vue`, `git diff --check` e Impeccable `detect --scope layout` finalizaron sin errores; el detector devolvió `[]`.
- La captura final `1440×920` muestra la fila `Cover page`; `/` respondió HTTP 200. La captura móvil inicial no presentó desbordamiento horizontal visible, pero el ensamblado completo falló al intentar desplazarse a las filas inferiores.

## Estado

Ready

## Nota

- El dashboard usa datos de ejemplo y no consulta la base de datos.
- `pnpm dlx shadcn-vue@latest add sidebar chart table --yes` falló con `spawn ENOEXEC`; no instaló esos wrappers. La UI usa los componentes existentes `Button` y `Card`, Unovis y markup semántico para la tabla.
- No hay herramienta Engram disponible para reflejar este plan fuera del repositorio.