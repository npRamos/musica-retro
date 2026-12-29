## Context

El encabezado del inicio tiene el título y dos botones circulares: sortear y Ajustes. La spec `consulta` pide que tenga solo las acciones de la app y que «Música Retro» se lea completo a 360 px.

## Goals / Non-Goals

**Goals:** llegar a los deseados con un toque desde el inicio, con un solo camino.

**Non-Goals:** cambiar la lista, su buscador o el alta de deseados.

## Decisions

- **Un botón en el encabezado.** Está siempre a la vista, en todas las pestañas y sin importar el scroll. Alternativas: una pestaña más, que se confunde con los formatos que ya se tienen; o una fila sobre la lista, que ocupa alto y se va al desplazarse.
- **Se saca de Ajustes.** Con la entrada en el inicio, la otra repite y alarga una pantalla de configuración.
- **Sin número en el botón.** Una cantidad sobre el ícono parece un aviso de algo pendiente. La lista ya la muestra.
- **El atrás no necesita código nuevo.** `volver` usa el historial. Solo cambia la pantalla alternativa, para cuando no hay nada detrás: de `ajustes` a `''`, en `Deseados.jsx` y en `encabezadoDeEspera`.

## Risks / Trade-offs

- **[El título entra justo a 360 px]** → medido en Chrome con su tipografía: ocupa 168 px y con tres botones quedan 172. En pantallas más angostas se corta, como ya permite el diseño. Se comprueba en la app.
- **[Quien la buscaba en Ajustes no la encuentra]** → el botón usa el mismo ícono y el mismo nombre.
