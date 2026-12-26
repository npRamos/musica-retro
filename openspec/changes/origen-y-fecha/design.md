## Context

El alta crea el disco con la función `agregar_disco` y después completa el estado y la observación con un `update`. La fecha la pone la base (`default now()`). La edición ya permite cambiarla y la guarda a las 12:00 locales, para que ningún huso horario la corra de día.

## Goals / Non-Goals

**Goals:**
- Guardar la fecha y el origen desde el alta, sin perderlos al exportar, importar o unir bandas.

**Non-Goals:**
- Origen o fecha por copia: son del disco.
- Filtrar u ordenar por origen, y sumarlo a los deseados.
- Cambiar el nombre del orden "Última compra".

## Decisions

### Dos columnas opcionales

`origen text` (`'compra'`, `'regalo'` o null) y `regalo_de text` (hasta 100 caracteres, solo si es regalo), con checks en la base. Null es "no se sabe": no se da por hecho que los discos ya cargados fueron compras. Un booleano `regalado` no distinguiría "compra" de "sin dato".

### El alta completa con el `update` que ya existe

Fecha y origen se suman al `update` que hoy guarda estado y observación. No hace falta cambiar la firma de `agregar_disco`. Si ese paso falla, el disco ya está creado, se avisa el error y se completa al editar, como hoy con el estado.

### La fecha solo se manda si cambió

Sin tocarla, la base pone el momento exacto, que ordena bien varios discos cargados el mismo día. Si se eligió otra, va a las 12:00 locales, como en la edición. Se compara con la fecha que mostraba el formulario al abrirse, así un alta que cruza la medianoche no se toma como un cambio.

### Selector que se puede dejar vacío

Compra y Regalo van en un `Segmentado`. Tocar la opción elegida la quita. "Regalo de" aparece solo con Regalo.

### Planilla

Origen y Regalo de van al final, para no mover las columnas de siempre. Un nombre sin origen se toma como regalo. Un nombre con "Compra" es un error, para no descartar un dato en silencio.

## Risks / Trade-offs

- [Publicar la app antes de la migración] → la sincronización fallaría porque las columnas no existen. Primero la migración, después el push a `main`, que publica solo.
- [`fusionar_bandas` se redefine entera] → se copia de la última versión (`20261214000000_datos_de_banda.sql`) y se prueba en una base descartable.

## Migration Plan

1. Aplicar `20261226000000_origen.sql`. La app publicada sigue funcionando, porque las columnas son opcionales.
2. Publicar la app.
3. Para volver atrás, alcanza con publicar la versión anterior: las columnas pueden quedar.
