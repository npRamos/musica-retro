## Context

`FormDisco` sirve para el alta y la edición, pero `conMusicbrainz = !editando && online` apaga la búsqueda al editar. `completar_disco` conserva los temas anteriores si no llegan nuevos (`coalesce`): está bien para completar el mismo disco, no para cambiarlo por otro.

## Goals / Non-Goals

**Goals:**
- Corregir un disco mal cargado sin borrarlo.
- No perder fotos propias sin que la usuaria lo pida.

**Non-Goals:**
- Buscar sola, sin que se elija una sugerencia.
- Cambiar "Completar desde MusicBrainz".

## Decisions

### La búsqueda se activa al escribir

En la edición, MusicBrainz se consulta recién cuando cambia la banda o el nombre. Abrir la edición para otra cosa no gasta pedidos ni abre listas. `CampoDisco` se usa siempre que hay conexión, con la búsqueda apagada hasta entonces: si se cambiara de componente al escribir, el campo perdería el foco.

### Todo en un solo `update`

Los datos de MusicBrainz van en el mismo `update` que el título, y no en una llamada posterior a `completar_disco`. Así, si hay conflicto con otro disco no se guarda nada, y los temas viejos se pueden borrar. No hace falta migración.

Los temas se conservan solo si el disco elegido es el mismo de antes (mismo `mb_release_group`) y no llegaron nuevos.

### Reemplazar imágenes es una elección

Si el disco ya tiene imagen y la edición trae otra, aparece "Reemplazar la tapa por la de MusicBrainz", sin marcar. Al marcarla, se ve la nueva en la vista previa. Sacar una foto propia desmarca la opción.

### Esperar las ediciones

En la edición no se puede guardar mientras se buscan las ediciones o los temas: guardar antes borraría los temas viejos sin tener los nuevos. Si MusicBrainz no responde, se puede guardar igual.

## Risks / Trade-offs

- [MusicBrainz falla al traer los temas de otro disco] → el disco queda sin temas, que es mejor que con los de otro. Se completa después.
