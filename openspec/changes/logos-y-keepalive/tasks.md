## 1. Keep-alive

- [x] 1.1 Migración `supabase/migrations/20261206000000_actividad.sql`:
  - tabla `public.actividad` de una sola fila, con RLS activado y sin policies;
  - función `public.registrar_actividad()`, `security definer` y `search_path = ''`, que hace un upsert de `ultima` y `veces`;
  - `revoke execute ... from public` y `grant execute ... to anon, authenticated`.
- [x] 1.2 `.github/workflows/keepalive.yml`: cron `17 */6 * * *`, llamar a `/rest/v1/rpc/registrar_actividad` y actualizar el comentario del encabezado. El paso del latido del repo no cambia.
- [x] 1.3 README, sección Keep-alive: la frecuencia nueva, que escribe en `public.actividad`, y cómo comprobar que llega.
- [x] 1.4 La usuaria corre la migración en Supabase.
- [ ] 1.5 Después del push, correr el workflow a mano y comprobar que `veces` subió en `public.actividad`.

## 2. Logos: filtro y criterio

- [x] 2.1 `src/index.css`: clase `.logo-invertido` con `filter: invert(1) hue-rotate(180deg)`.
- [x] 2.2 `Portadas.jsx` (`PortadaBanda`) y `EditarBanda.jsx` (las dos vistas previas): usar `.logo-invertido` en lugar de `invert`.
- [x] 2.3 `src/lib/logo.js`: umbral 0,12 en `debeInvertirse`, con luminancia relativa (canales linealizados), y actualizar el comentario.
- [x] 2.4 `src/lib/logo.test.js`: rojo puro no se invierte, azul puro sí, negro sí, un logo opaco nunca. Revisar que los tests existentes sigan valiendo con el umbral nuevo.

## 3. Logos: interruptor en Editar banda

- [x] 3.1 `EditarBanda.jsx`: estado del interruptor, que arranca con `valor.invertir` si hay un logo nuevo, o con `banda.logo_invertir` si no. Se muestra solo si hay logo, y la vista previa lo usa.
- [x] 3.2 `EditarBanda.jsx`: al elegir, buscar o quitar un logo, el interruptor toma el valor detectado.
- [x] 3.3 `catalogoContexto.jsx`: forma de guardar solo `logo_invertir` cuando el logo no cambió, sin subir el archivo ni tocar `logo_buscado_en`. Con un logo nuevo, `cambiarLogoBanda` usa el valor del interruptor.
- [ ] 3.4 Probar en el celular: Slipknot, Quiet Riot y Sumo se ven rojos (con el filtro nuevo, o apagando el interruptor), Metallica sigue en blanco, y el tema claro no cambia.

## 4. Cierre

- [x] 4.1 `npm test` y `npm run build` sin errores.
- [x] 4.2 Cerrar los issues #14 y #17 con el commit.
