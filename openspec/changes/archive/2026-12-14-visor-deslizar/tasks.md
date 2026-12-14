## 1. Visor

- [x] 1.1 `Carrusel.jsx`: guardar la cara abierta como índice y pasar al `Visor` `caras`, `indice`, `alCambiar` y `alCerrar`.
- [x] 1.2 `Visor`: `useDeslizar(…, { enCapa: true })` solo con la imagen entera. Pasa a la cara siguiente o anterior sin dar la vuelta, y vuelve a "entera" al cambiar.
- [x] 1.3 Extraer el indicador (puntos + nombre) a un componente y usarlo en el carrusel y, en blanco, al pie del visor cuando hay dos caras.
- [x] 1.4 Al cerrar, el carrusel va sin animación a la cara que se estaba viendo.

## 2. Cierre

- [x] 2.1 `npm test` y `npm run build` sin errores.
- [x] 2.2 Probar en el celular: tapa → deslizar → contratapa; ampliar y desplazar sin que cambie; disco sin contratapa; cerrar en la contratapa; atrás del sistema cierra el visor; el gesto del borde sigue siendo atrás.
