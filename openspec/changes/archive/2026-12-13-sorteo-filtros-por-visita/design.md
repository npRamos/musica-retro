## Context

`Sorteo.jsx` toma `sorteoFormato` y `sorteoGeneros` de `usePreferencias()`, que los guarda en `localStorage`. La ronda (las bolas que ya salieron) vive en el módulo `sorteo.js`: sobrevive a navegar dentro de la app y se pierde al recargar. Los chips de género muestran los primeros 8 (`CHIPS`) y el resto queda detrás de "Ver todos". Un género elegido que cae más allá del octavo no se ve con los filtros plegados de esa forma.

La pantalla de sorteo se deja (y se vuelve) por varios caminos:

```
 Inicio ──"Sortear un disco"──▶ Sorteo ──"Ver disco"──────────▶ Disco  ──atrás──▶ Sorteo
                                   ├────"Ver banda"──────────▶ Banda  ──atrás──▶ Sorteo
                                   ├────"Completar géneros"──▶ Géneros ─atrás──▶ Sorteo
                                   └────atrás──▶ Inicio
```

## Goals / Non-Goals

**Goals:**
- Cada visita al sorteo arranca sin filtros.
- Dentro de una visita, los filtros y la ronda se mantienen, también al ir y volver del disco, la banda o Completar géneros.
- Ver siempre qué géneros están elegidos.

**Non-Goals:**
- Cambiar cómo funciona la ronda o el sorteo en sí.
- Recordar el último filtro "por si acaso" en otro lado.

## Decisions

### Se limpia al entrar, no al salir

"Salir" es difícil de detectar: ir al disco desmonta la pantalla igual que volver a Inicio. En cambio, la entrada tiene un solo lugar claro: el botón "Sortear un disco" de Inicio. Ese botón llama a `nuevaVisita()` (en `sorteo.js`), que deja los filtros en Todos y sin géneros, y después navega.

Así, volver a Sorteo con atrás desde el disco, la banda o Completar géneros no pasa por Inicio y conserva todo.

Una entrada directa por URL (`#/sorteo`) o recargar la app también arranca de cero, porque el módulo se carga de nuevo.

**Alternativa descartada:** limpiar al desmontar la pantalla según el destino. Hay que distinguir "atrás a Inicio" de "ir al disco", y eso ata la lógica del sorteo al router.

### Los filtros viven en el módulo, junto a la ronda

`sorteo.js` suma un estado `filtros = { formato: 'todos', generos: [] }` con `leerFiltros()`, `cambiarFiltros(parcial)` y `nuevaVisita()`. `Sorteo.jsx` se suscribe con `useSyncExternalStore`, con el mismo patrón que `preferencias.js`, o con un estado local inicializado desde el módulo y escrito en los dos lados. Como la pantalla es la única que los usa, alcanza con lo más simple que no pierda el valor al desmontar.

La ronda ya se reinicia cuando cambia `claveFiltros`, así que al limpiar los filtros la ronda vuelve a empezar sola.

### Chips: los elegidos primero

Con "Ver todos" cerrado se muestran **los elegidos primero**, en su orden por cantidad, y después los demás hasta completar 8. Si hay más de 8 elegidos, se ven todos. Con "Ver todos" abierto, la lista queda en el orden por cantidad de siempre, así los chips no saltan de lugar al tocarlos.

**Alternativa descartada:** abrir "Ver todos" solo cuando hay un elegido escondido. Muestra la lista larga sin que se la pida.

### Preferencias viejas

`sorteoFormato` y `sorteoGeneros` se quitan de `POR_DEFECTO`. Si quedaron guardadas en el dispositivo, no molestan: nadie las lee. No hace falta borrarlas.

## Risks / Trade-offs

- **Quien sorteaba siempre con el mismo filtro tiene que elegirlo cada vez.** Es lo que pide el issue: se prefiere ver los filtros explícitos.
- **Entrar al sorteo desde otro lugar en el futuro** (por ejemplo, desde la ficha de banda) tendría que decidir si llama a `nuevaVisita()`. Queda escrito en el código, junto al botón de Inicio.
