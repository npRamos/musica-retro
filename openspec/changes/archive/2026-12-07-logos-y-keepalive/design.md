## Context

**Logos.** `procesarLogo` (`src/lib/imagen.js`) dibuja el logo en un canvas y llama a `debeInvertirse` (`src/lib/logo.js`). Esa función calcula la luminancia media de lo visible, ponderada por alfa, y marca el logo para invertir si queda debajo de 0,35 y tiene transparencia. El resultado se guarda una sola vez en `bandas.logo_invertir`, y `PortadaBanda` y `EditarBanda` aplican la clase `invert` de Tailwind.

Con la fórmula de luminancia, el rojo puro (255, 0, 0) da 0,21: cuenta como oscuro. `invert()` lo lleva a (0, 255, 255), que es cian. Lo mismo pasa con los azules y violetas saturados.

**Keep-alive.** `.github/workflows/keepalive.yml` corre con `17 9 */3 * *` y hace un POST a `/rest/v1/rpc/ping`, que ejecuta `select 1`. Todas las corridas terminaron bien, y aun así Supabase mandó el aviso de inactividad. Su documentación dice que un proyecto gratis está inactivo si en la última semana no recibió unas pocas consultas a la base por día, sin aclarar qué cuenta. Un comentario de la comunidad dice que las escrituras (INSERT/UPDATE) sí cuentan con seguridad.

## Goals / Non-Goals

**Goals:**
- Que un logo de color se vea con su color.
- Que los logos negros sobre transparente se sigan viendo blancos.
- Poder corregir a mano un logo que la detección resuelve mal, incluidos los ya guardados.
- Que Supabase no vuelva a avisar por inactividad.

**Non-Goals:**
- Recalcular automáticamente `logo_invertir` de los logos existentes. Con el filtro nuevo se leen bien igual, y el interruptor permite el ajuste fino.
- Garantizar el criterio interno de Supabase: no está documentado. Se toma la opción más segura.
- Cambiar el latido del repo para la regla de 60 días de GitHub.

## Decisions

### Invertir la luz y conservar el tono

El filtro pasa de `invert(1)` a `invert(1) hue-rotate(180deg)`. `invert` gira el tono 180°, y `hue-rotate(180deg)` lo devuelve:

| Color original | Con `invert` | Con `invert hue-rotate(180deg)` |
|---|---|---|
| negro | blanco | blanco |
| gris oscuro | gris claro | gris claro |
| rojo (255, 0, 0) | cian | rojo claro (≈ 255, 146, 146) |
| azul oscuro | amarillo | azul claro |

Va como una clase propia en `src/index.css` (por ejemplo `.logo-invertido`), para no repetir la combinación en cada lugar. **Alternativa descartada:** solo cambiar el criterio de detección. Eso deja mal los logos que ya están guardados, y los logos mixtos (texto negro con detalles rojos) igual tendrían los detalles cian.

### Criterio: invertir solo lo que no se lee

`debeInvertirse` mantiene la luminancia media ponderada por alfa y la condición de transparencia, pero el umbral pasa de 0,35 a **0,12**, y la luminancia pasa a ser la relativa de WCAG: cada canal se linealiza antes de ponderarlo. Sin linealizar, el umbral no equivale a 3:1 en los tonos intermedios: un gris `#333` daría 0,20 (no se invertiría) cuando su luminancia real es 0,03 (≈ 1,5:1, ilegible). En los colores puros las dos fórmulas coinciden. Con eso el logo tiene un contraste de al menos 3:1 contra el fondo oscuro de la tarjeta (≈ `#141218`, luminancia ≈ 0,007), que es el mínimo para elementos gráficos.

- Rojo puro: 0,21, no se invierte.
- Azul puro: 0,07, se invierte y pasa a azul claro.
- Negro: 0, se invierte y pasa a blanco.

**Alternativa descartada:** invertir solo los logos casi grises (por saturación). Un azul marino saturado quedaría sin invertir e ilegible.

### Interruptor en Editar banda

Debajo de la vista previa del logo va un interruptor, "Invertir colores del logo", visible solo si hay logo. Arranca con el valor detectado, o con el guardado si el logo no cambió. La vista previa se actualiza al tocarlo. Al guardar:
- Con un logo nuevo, `cambiarLogoBanda` recibe `{ blob, invertir }` con el valor del interruptor, igual que hoy.
- Si solo cambió el interruptor, se actualiza solo `logo_invertir`: no se vuelve a subir el archivo ni se toca `logo_buscado_en`.

### Keep-alive: escribir, y más seguido

Una migración nueva crea:

```sql
create table public.actividad (
  id boolean primary key default true check (id),   -- una sola fila
  ultima timestamptz not null default now(),
  veces bigint not null default 0
);
-- RLS activado y sin policies: nadie lee ni escribe la tabla directamente.

create function public.registrar_actividad() returns timestamptz
  language sql security definer set search_path = ''
as $$
  insert into public.actividad (id, ultima, veces) values (true, now(), 1)
  on conflict (id) do update set ultima = now(), veces = public.actividad.veces + 1
  returning ultima
$$;
-- execute solo para anon y authenticated; se revoca de public.
```

Sigue el mismo patrón que `ping()`: lo único que `anon` puede hacer es llamar a esta función, que no recibe parámetros ni devuelve datos del catálogo. `ping()` queda sin uso, pero no se borra en esta migración: si se borrara, el workflow viejo fallaría en el rato que pasa entre correr la migración y hacer el push.

El cron pasa a `17 */6 * * *` (4 veces por día). GitHub atrasa los workflows programados, a veces varias horas, y aun así quedan varias corridas por día. Un repo público no paga por los minutos de Actions.

**Alternativas descartadas:**
- Solo subir la frecuencia, sin escribir: no hay certeza de que un `select 1` cuente.
- Leer una tabla del catálogo con `anon`: RLS devuelve 0 filas, y tampoco hay certeza de que cuente.
- Un cron dentro de Supabase (`pg_cron`): actividad que genera el propio proyecto, que probablemente no cuente como "de usuario".

## Risks / Trade-offs

- **[Supabase usa otro criterio]** → `actividad.ultima` y `veces` permiten comprobar que las escrituras llegan. Si vuelve a avisar, el siguiente paso es sumar una lectura de un endpoint de Auth o de Storage.
- **[La fila crece sin límite]** → es una sola fila. `veces` sube unas 1.500 veces por año.
- **[El rojo claro no es el rojo original]** → solo pasa con logos marcados para invertir. Con el criterio nuevo, los logos rojos nuevos no se invierten, y los ya guardados se corrigen con el interruptor.
- **[Un logo claro con fondo propio]** → no cambia: la condición de transparencia sigue igual.

## Migration Plan

1. La usuaria corre la migración en Supabase (SQL Editor o `supabase db push`).
2. Push a `main`: el workflow nuevo llama a `registrar_actividad`.
3. Correr el workflow a mano una vez y comprobar en `public.actividad` que `veces` subió.
4. En Editar banda, apagar el interruptor de Slipknot, Quiet Riot y Sumo si se prefiere el rojo original.

**Rollback:** volver el workflow a `ping`, que sigue existiendo. La tabla y la función nuevas pueden quedar.

## Open Questions

_Ninguna._
