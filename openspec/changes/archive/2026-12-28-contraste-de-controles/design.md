## Context

`--metal` pinta a la vez los controles, los separadores y los marcos. En el tema oscuro vale `#3d3942`. Contraste calculado con los colores de la app, contra el fondo, la superficie sólida y el fondo con la luz del acento en su punto más fuerte:

| Color (tema oscuro) | Fondo | Peor caso |
| --- | --- | --- |
| `--metal`, hoy en los campos | 1,73 | 1,56 |
| `--metal` al 70 %, hoy en los chips | 1,41 | 1,34 |
| `--acento` violeta, hoy en lo activo | 2,87 | 2,59 |
| `--acento` rojo, hoy en lo activo | 3,13 | 2,83 |
| `#716b7a`, propuesto | 3,80 | 3,42 |
| `--acento-texto` violeta / rojo | 7,65 / 6,48 | 6,90 / 5,85 |

## Goals / Non-Goals

**Goals:** 3:1 en las líneas y los bordes de todos los controles, en los dos temas y con los dos acentos.

**Non-Goals:** cambiar separadores, marcos de tapas, contenedores de ventanas, la madera del estante o la batea, rellenos de acento, controles deshabilitados o textos.

## Decisions

- **Un color nuevo, `--control`, en vez de aclarar `--metal`.** Aclarar `--metal` también marcaría los separadores y los marcos, que tienen que seguir tenues. En el tema oscuro vale `#716b7a`, el mismo tono de `--metal` con más luz; en el claro, lo mismo que `--metal`.
- **Sin transparencia en los bordes de controles.** Al 70 %, `#716b7a` baja a 2,4:1. Por eso los chips usan el color entero, y en el tema claro se ven un poco más marcados.
- **Activo y foco con `--acento-texto`, que ya existe.** En el tema claro es el mismo color que `--acento`, así que ahí no cambia nada. Aclarar `--acento` afectaría los rellenos y el texto que llevan encima.
- **Qué es un control:** lo que se escribe, se toca o se elige y se reconoce por su borde. En una fila que se toca, la línea separa filas: sigue tenue. Las etiquetas de género, estado y formato que no se tocan también.
- **Una prueba automática lee los colores de `index.css`** y comprueba el 3:1, para que un cambio de color futuro no lo rompa.

## Risks / Trade-offs

- [Los formularios largos se ven más cargados] → el gris elegido supera 3:1 con poco margen, sin acercarse al texto.
- [Un control nuevo puede volver a usar `border-metal`] → un comentario junto a los colores dice cuál va en cada caso.
