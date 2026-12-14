## Context

`Carrusel` arma `caras` (tapa y, si hay, contratapa) y guarda la cara abierta en `ampliada`. `Visor` recibe una sola `cara` y alterna entre verla entera (`max-h-full max-w-full`) y al doble (`w-[200%]`, con scroll dentro del `<dialog>`).

`useDeslizar` ya sabe trabajar dentro de una capa con `{ enCapa: true }`. Sin eso, ignora todo lo que está dentro de un `<dialog>`, y por eso el gesto del detalle no cambia de disco con el visor abierto. Tiene en cuenta el recorrido mínimo, la proporción horizontal/vertical, los bordes reservados para el gesto de atrás y el segundo dedo.

## Goals / Non-Goals

**Goals:**
- Pasar entre tapa y contratapa sin salir del visor.
- No romper el desplazamiento de la imagen ampliada.

**Non-Goals:**
- Animar el paso de una imagen a la otra como un carrusel con arrastre. Alcanza con un cambio directo, como en el detalle al cambiar de disco.
- Pellizcar para hacer zoom.
- Pasar a otro disco desde el visor.

## Decisions

### El visor recibe las caras y un índice

```
Carrusel ── caras, indice, alCambiar, alCerrar ──▶ Visor
   ▲                                                 │
   └──────────── al cerrar: irA(indice) ◀────────────┘
```

`Carrusel` guarda `abierta` como índice en vez de como objeto. `Visor` muestra `caras[indice]` y, al deslizar, llama a `alCambiar(i)`. Al cerrar, el carrusel hace `irA(indice)` sin animación, así el detalle queda en la cara que se estaba viendo.

Al cambiar de cara, el visor vuelve a "entera" (`ampliada = false`).

### Deslizar solo sin ampliar

Con la imagen ampliada, el `<dialog>` tiene scroll horizontal propio. Si el gesto también cambiara de cara, cada desplazamiento para leer los temas se confundiría con un cambio. Por eso, con `ampliada`, los handlers de `useDeslizar` no se pasan.

**Alternativa descartada:** cambiar de cara al llegar al borde de la imagen ampliada. Es más difícil de descubrir y fácil de disparar sin querer.

### En los extremos no da la vuelta

Desde la tapa, deslizar hacia la derecha no hace nada. Desde la contratapa, hacia la izquierda tampoco. Es lo mismo que en el carrusel del detalle y al cambiar de disco. Sin contratapa, el gesto no hace nada.

### Indicador

Si hay dos caras, al pie del visor, en lugar del texto de ayuda actual o junto a él, van los mismos puntos y el nombre ("Tapa" / "Contratapa") que usa el carrusel, en blanco sobre el fondo oscuro. Los puntos también se pueden tocar. Se puede extraer el indicador del carrusel a un componente chico para usarlo en los dos lugares.

## Risks / Trade-offs

- **El gesto de atrás del sistema en los bordes:** `useDeslizar` ya ignora los 24 px de cada borde. No cambia.
- **Tocar para ampliar y deslizar comparten el puntero:** un deslizamiento corto (menos de 60 px) termina siendo un clic y amplía la imagen. Hoy pasa lo mismo con el gesto del detalle sobre los botones. Si molesta, se ignora el `click` cuando hubo un movimiento considerable.
