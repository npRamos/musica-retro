## 1. Base

- [x] 1.1 Migración `supabase/migrations/2026121X000000_datos_de_banda.sql`: `mb_datos jsonb`, `mb_datos_en timestamptz` y `correcciones jsonb not null default '{}'` en `bandas`.
- [x] 1.2 Trigger `before update of mbid on bandas`: si `mbid` cambia, limpia `mb_datos` y `mb_datos_en`.
- [x] 1.3 Redefinir `fusionar_bandas` desde su última versión (`20261106000000_estado_y_deseados.sql`) para combinar `mb_datos`, `mb_datos_en` y `correcciones`.
- [x] 1.4 Aplicar la migración y probar la unión de dos bandas a mano.

## 2. MusicBrainz

- [x] 2.1 `musicbrainz.js`: `datosDeArtista(mbid)` con `artist/{mbid}?inc=artist-rels`, simplificado a `{ tipo, pais, zona, inicio, fin, integrantes }`. Integrantes agrupados por artista, con períodos. Solistas sin años ni integrantes.
- [x] 2.2 Tabla de traducción de instrumentos y roles frecuentes.
- [x] 2.3 Tests con respuestas guardadas: grupo activo, grupo separado, integrante en dos etapas, solista y fechas parciales.

## 3. Lógica de la ficha

- [x] 3.1 `bandaDatos.js`: `datosVisibles(banda)` (combina `mb_datos` y `correcciones`), `lineaDeDatos` ("Grupo · Buenos Aires, Argentina · 1982–1997") y orden de integrantes (actuales primero). País con `Intl.DisplayNames('es')`. Con tests.
- [x] 3.2 `bandaDatos.js`: `correccionesAlGuardar(mbDatos, valores)`, que deja solo lo que difiere de MusicBrainz y distingue "corregido a vacío" de "sin corregir". Con tests.

## 4. Catálogo

- [x] 4.1 `catalogoContexto.jsx`: sumar `mb_datos, mb_datos_en, correcciones` al `select` de bandas.
- [x] 4.2 `traerDatosBanda(banda)`: pide, guarda `mb_datos` y `mb_datos_en`, y actualiza el estado. Evita pedir dos veces la misma banda en la sesión.
- [x] 4.3 Pedir los datos al enlazar, junto al logo.
- [x] 4.4 `corregirDatosBanda(banda, correcciones)`.

## 5. Pantallas

- [x] 5.1 `Banda.jsx`: línea de datos en la cabecera; al abrir con conexión, `mbid` y sin `mb_datos_en`, llamar a `traerDatosBanda`.
- [x] 5.2 `Banda.jsx`: sección plegable "Integrantes (n)", cerrada por defecto.
- [x] 5.3 `Banda.jsx`: pie "Datos de MusicBrainz · fecha · Actualizar", solo con `mbid`. Deshabilitado sin conexión.
- [x] 5.4 `EditarBanda.jsx`: sección "Datos de la banda" (tipo, zona, país, desde, hasta, integrantes) con "Corregido · Volver al de MusicBrainz" por campo.

## 6. Cierre

- [x] 6.1 `npm test` y `npm run build` sin errores.
- [x] 6.2 Probar en el celular: una banda enlazada sin datos (se traen solos), Actualizar, corregir el país y actualizar, volver al de MusicBrainz, integrantes plegados, una banda sin enlazar con datos a mano, un solista, sin conexión.
