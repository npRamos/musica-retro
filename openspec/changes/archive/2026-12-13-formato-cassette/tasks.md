## 1. Registro de formatos (refactor, sin cambios visibles)

- [x] 1.1 `src/lib/formatos.js`: `FORMATOS`, `ORDEN` y `PESTANAS` con vinilo y CD nada más. Helpers: `pestanaDe(formato)`, `slugDePestana`, `pestanaDeSlug`, `formatosDePestana`, `nombre`, `singular`. Con tests.
- [x] 1.2 `router.js`: `claveDe` y `SLUG_FORMATO`/`FORMATO_DE_SLUG` desde el registro, por pestaña. Los tests de `router.test.js` siguen pasando.
- [x] 1.3 `catalogo.js`: `resumenDeBanda` → `{ porFormato, titulos, enVarios }`; `verDeFicha` con N formatos; `enOtrosFormatos` devuelve una lista; representante de un título según `ORDEN`. Con tests.
- [x] 1.4 `Inicio.jsx`: pestañas desde `PESTANAS`; listas filtradas por los formatos de la pestaña; buscador con un aviso por cada otra pestaña con coincidencias (`buscar` devuelve el conteo por pestaña). Con tests de `buscar`.
- [x] 1.5 `estado.js`, `importar.js`, `exportar.js`, `sorteo.js` y `discografia.js` toman sus datos del registro. Los tests siguen pasando.
- [x] 1.6 `Banda.jsx`: resumen y selector con N formatos. `Disco.jsx`: una fila "También en …" por formato. `FormDeseado.jsx` y `FormDisco.jsx`: opciones desde el registro.
- [x] 1.7 `Estante.jsx` (`ALTO` por formato), `Batea.jsx`, `imagenCompartir.js` e `Iconos.jsx` (`IconoFormato`): un mapa por formato en lugar de `formato === 'cd'`.
- [x] 1.8 Cambiar los textos de "en los dos" a "en más de un formato".
- [x] 1.9 `npm test` y `npm run build`. Probar a mano que todo se ve igual que antes (pestañas, ficha, detalle, sorteo, estante, exportar). Commit separado.

## 2. Base

- [x] 2.1 Migración `2026121X000000_cassette.sql`: `alter type public.formato_disco add value 'cassette'`. Recrear `discos_estado_valores` con `cinta_enredada` y `sin_caratula`.
- [x] 2.2 Aplicar la migración y comprobar que `agregar_disco` e `importar_discos` aceptan `cassette`.

## 3. Cassette

- [x] 3.1 `formatos.js`: entrada `cassette` (nombre, singular, pestaña `otros`, estados, alias, CSV, regex de MB) y pestaña `otros` con `soloSiHay`. Con tests.
- [x] 3.2 `estado.js`: etiquetas "Cinta enredada" y "Sin carátula". Con tests de `estadoDelFormato` (CD → cassette conserva "Caja rota").
- [x] 3.3 `importar.js`: alias `cassette`, `casete`, `k7` y `cas`. `Importar.jsx`: ayuda actualizada. Con tests.
- [x] 3.4 `Iconos.jsx`: `IconoCassette`, con el mismo trazo que los otros.
- [x] 3.5 `Inicio.jsx`: pestaña "Otros" solo si hay discos. Si la recordada quedó vacía, cae en Vinilos. Badge de formato en las tarjetas de Otros. El `+` precarga cassette.
- [x] 3.6 `Estante.jsx`: lomo del cassette (`ALTO.cassette ≈ 0.55`, ancho como el CD).
- [x] 3.7 `Batea.jsx`: cassette que sale de su caja, quieto con movimiento reducido.
- [x] 3.8 `imagenCompartir.js`: `dibujarCassette`.
- [x] 3.9 Sorteo y exportar: opción "Cassettes" solo si hay alguno.
- [x] 3.10 `Segmentado` de la ficha con 4 opciones: probar en 360 px y ajustar si no entra.

## 4. Cierre

- [x] 4.1 `npm test` y `npm run build` sin errores.
- [x] 4.2 Cargar el cassette real desde MusicBrainz (edición en cassette) y probar: pestaña Otros, ficha de la banda con el selector, "También en …", buscador desde Vinilos, estado del disco, estante, sorteo con "Cassettes", imagen para compartir, exportar "Cassettes", importar con `k7`.
- [x] 4.3 Probar en el celular con el tema oscuro y el claro.
