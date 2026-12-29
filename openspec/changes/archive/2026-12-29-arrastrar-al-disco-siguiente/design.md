## Context

`useDeslizar` solo mira dónde empieza y dónde termina el gesto. El detalle tiene `touch-action: pan-y`, así que el navegador le deja el movimiento horizontal a la app. El visor y el estante usan el mismo hook.

## Goals / Non-Goals

**Goals:** que al arrastrar se vea el disco de al lado, sin agregar nada a la pantalla en reposo.

**Non-Goals:** cambiar el carrusel de tapa y contratapa, el visor o el estante; arrastrar con el mouse.

## Decisions

- **Seguir al dedo, sin indicadores.** Se descartaron las flechas, por #12, y los puntos, que con muchos discos no dicen cuántos hay ni entran en una línea.
- **El de al lado se arma recién al arrastrar.** Usa el mismo componente que el disco actual (`Datos`), sin los botones del final: así nada cambia de lugar al terminar de pasar. Tenerlo siempre armado cargaría imágenes de más.
- **Entra desde arriba de la pantalla**, aunque el disco actual esté desplazado hacia abajo, porque cada disco abre desde arriba. Así no salta al terminar.
- **El encabezado no se mueve.** «Detalle» y la flecha de volver son los mismos en los dos discos.
- **Un arrastre empieza a los 10 px, si es más horizontal que vertical,** para no temblar al desplazarse. Al soltar, pasa con más de 60 px de costado, como hoy; la altura ya no cuenta, porque se vio al disco moverse.
- **Teclado:** ← y → no actúan con una capa abierta, con el foco en la imagen (ahí mueven el carrusel) ni junto con otra tecla.
- **Movimiento reducido:** el disco sigue al dedo, porque lo mueve la persona, pero al soltar cambia sin animación.

## Risks / Trade-offs

- **[Quien nunca arrastra de costado sigue sin enterarse]** → es lo que se eligió en #12. Un roce apenas inclinado ya muestra el borde del otro disco.
- **[Arrastrar a los saltos en celulares lentos]** → se mueve solo con `transform`, sin volver a armar la pantalla en cada paso.
- **[Soltar sobre un botón lo activaría]** → si hubo arrastre, ese toque no cuenta.
