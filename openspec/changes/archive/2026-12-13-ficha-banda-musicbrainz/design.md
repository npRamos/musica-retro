## Context

`bandas` tiene `nombre`, `imagen_path`, `mbid`, `logo_path`, `logo_invertir`, `logo_buscado_en`, `generos` y `generos_estado`. El catálogo se carga entero (`catalogoContexto.jsx`) y se guarda en el dispositivo para usarlo sin conexión. Las bandas se actualizan directo con `supabase.from('bandas').update(...)`, ya que la política `bandas_de_miembros` lo permite.

Hay un precedente: el logo se busca una vez, en segundo plano, cuando la banda queda enlazada (`logo_buscado_en` evita repetir). El cliente de MusicBrainz (`crearCliente`) ya pone en cola los pedidos a uno por segundo, reintenta ante un 503 y comparte pedidos iguales.

`fusionar_bandas` (definida por última vez en `20261106000000_estado_y_deseados.sql`) ya combina `mbid`, imagen, logo y géneros de la banda que se une.

## Goals / Non-Goals

**Goals:**
- Mostrar tipo, origen, años de actividad e integrantes de la banda, también sin conexión.
- Corregir cualquiera de esos datos en la app, sin que "Actualizar" lo pise.
- No gastar pedidos de más: uno por banda, cuando se mira.

**Non-Goals:**
- Corregir los datos en MusicBrainz desde la app.
- Traer los datos de todas las bandas de una vez.
- Ficha de cada integrante, o "también tocó en…".
- Traducir los nombres de ciudades.

## Decisions

### Un pedido: `artist/{mbid}?inc=artist-rels`

Trae `type`, `country` (código ISO), `area`, `begin-area`, `life-span` (`begin`, `end`, `ended`) y las relaciones. Los integrantes son las relaciones `type: "member of band"` con `direction: "backward"`: cada una trae el artista, `begin`, `end`, `ended` y `attributes` (instrumentos, "original", "founder"…).

`datosDeArtista(mbid)` lo simplifica a:

```js
{
  tipo: 'grupo' | 'solista' | 'orquesta' | 'coro' | 'otro',
  pais: 'AR',                       // ISO, se muestra con Intl.DisplayNames('es')
  zona: 'Buenos Aires',             // begin-area, si es distinta del país
  inicio: '1982', fin: '1997',      // años; fin null si sigue activa
  integrantes: [
    { nombre: 'Gustavo Cerati', mbid, roles: ['voz', 'guitarra'], periodos: [{ inicio: '1982', fin: '1997' }] },
  ],
}
```

- Un integrante con varias etapas en la banda se agrupa en uno con varios `periodos`.
- Los instrumentos vienen en inglés ("lead vocals", "guitar"). Una tabla chica traduce los más comunes. Lo que no está en la tabla queda como viene.
- El país se muestra en castellano con `Intl.DisplayNames(['es'], { type: 'region' })`, porque el nombre del área viene en inglés.

### Solistas: sin años de actividad

Para un artista de tipo *Person*, `life-span` es el nacimiento y la muerte, no la actividad. En ese caso se guarda el tipo y el origen, pero no se muestran años ni integrantes. Si hacen falta, se cargan como corrección.

### Dónde se guarda: tres columnas en `bandas`

```
mb_datos      jsonb        ← lo último que trajo MusicBrainz (se reemplaza entero al actualizar)
mb_datos_en   timestamptz  ← cuándo se trajo (también si no trajo nada, para no repetir)
correcciones  jsonb        ← solo los campos corregidos: { pais?, zona?, inicio?, fin?, tipo?, integrantes? }

lo que se ve = { ...mb_datos, ...correcciones }
```

- Las correcciones son **por campo**. `integrantes` es un solo campo: si se corrige la lista, la lista corregida reemplaza a la de MusicBrainz.
- Un campo corregido a vacío se guarda como `null` en `correcciones` (por ejemplo, "esta banda no terminó"). No es lo mismo que no estar corregido.
- "Volver al de MusicBrainz" saca la clave de `correcciones`.

**Alternativa descartada:** columnas sueltas (`pais`, `inicio`, …) que se pisan al actualizar. Así se pierde la corrección o no se puede actualizar más.

**Alternativa descartada:** consultar en vivo con caché local. No funcionaría sin conexión la primera vez, y cada miembro haría sus propios pedidos.

### Cuándo se piden

1. **Al abrir la ficha**, con conexión, si hay `mbid` y `mb_datos_en` es null. Se pide en segundo plano, se guarda y la ficha se actualiza sola. Si falla, no se marca nada y se intenta la próxima vez.
2. **Al enlazar** la banda (en el mismo lugar donde se busca el logo una vez).
3. **"Actualizar"** en el pie de la ficha, cuando se quiera.

No hay carga masiva: con cientos de bandas serían varios minutos de pedidos compitiendo con las búsquedas del formulario.

### Cambiar el enlace limpia lo traído

Un trigger `before update of mbid on bandas` pone `mb_datos` y `mb_datos_en` en null cuando `mbid` cambia. Así no hay que acordarse en cada lugar del código que cambia el enlace (editar banda, alta de disco que enlaza, unir bandas). Las `correcciones` se conservan: son de la usuaria, y se pueden devolver a MusicBrainz una por una.

### Unir bandas

`fusionar_bandas` se redefine: el destino se queda con su `mb_datos` (o el del origen si no tiene, con su `mb_datos_en`). Las correcciones se combinan con `origen.correcciones || destino.correcciones`, así gana el destino. Hay que copiar la última versión de la función y sumar esas líneas.

### Ficha

```
┌──────────────────────────────────────────────┐
│ [logo]  thrash metal · heavy metal           │
│         Grupo · Los Ángeles, Estados Unidos  │  ← línea nueva (solo lo que haya)
│         1981–2002, 2004–hoy                  │
│         8 vinilos · 5 CDs · 2 en los dos     │
│         Ver en MusicBrainz ↗                 │
├──────────────────────────────────────────────┤
│ ▸ Integrantes (4)                            │  ← plegable, cerrado por defecto
├──────────────────────────────────────────────┤
│ [Todos · Vinilos · CDs]  …discos…            │
│                                              │
│ Datos de MusicBrainz · 13/12/2026 · Actualizar│  ← pie, solo si hay mbid
└──────────────────────────────────────────────┘
```

- Los datos corregidos llevan una marca discreta en la edición, no en la ficha. En la ficha se ven como cualquier otro dato.
- "Actualizar" está deshabilitado sin conexión.
- Si una banda sin `mbid` tiene correcciones, se ven igual, sin el pie.

### Edición

En `EditarBanda.jsx`, una sección "Datos de la banda" después de los géneros:

- **Tipo:** `Segmentado` o select con Grupo · Solista · Orquesta · Otro.
- **Origen:** zona (texto) y país (select con los países de `Intl.DisplayNames`, o texto libre).
- **Años:** desde y hasta (hasta vacío = sigue activa).
- **Integrantes:** lista editable (nombre, roles, desde–hasta), con agregar y quitar.

Cada campo muestra el valor efectivo. Si difiere del de MusicBrainz, aparece "Corregido · Volver al de MusicBrainz". Al guardar, solo los campos que cambiaron respecto de `mb_datos` van a `correcciones`. Un campo que quedó igual al de MusicBrainz se saca de `correcciones`.

## Risks / Trade-offs

- **Bandas con muchos integrantes históricos** (orquestas, bandas de 40 años): la lista puede ser larga. Está plegada por defecto, y adentro se ordenan los actuales primero.
- **El JSON de `bandas` engorda el catálogo guardado en el dispositivo:** unos cientos de bytes por banda. Es aceptable.
- **Traducción de instrumentos incompleta:** lo que no esté en la tabla se ve en inglés. Se puede ampliar con el uso.
- **Fechas parciales** (`1982`, `1982-05`, `1982-05-14`): se muestra solo el año.

## Migration Plan

1. Migración: columnas, trigger y `fusionar_bandas` redefinida. Es compatible hacia atrás: la app vieja ignora las columnas.
2. Deploy de la app. No hay backfill: los datos aparecen a medida que se abren las fichas.
