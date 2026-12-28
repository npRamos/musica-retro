Issues de la rama: #31 · base: `main`
Revisado hasta: `23d908c0bf07ef9815596b264132c2f143b050f6`

## 1. Teclado en las sugerencias

- [x] 1.1 `sugerencias.js`: cálculo de la opción siguiente, con tests: sin marca, extremos, lista vacía y marca que desapareció.
- [x] 1.2 `sugerencias.js`: hook con las teclas, la marca por id y el desplazamiento hasta la opción marcada.
- [x] 1.3 `Formulario.jsx`: opciones sin botón, con la marca visible y `aria-selected`; títulos y avisos fuera de las opciones para el lector.
- [x] 1.4 Usar el hook en `CampoBanda` y `CampoDisco`, con `aria-activedescendant`.

## 2. Cierre

- [x] 2.1 `npm test` y `npm run build` sin errores.
- [x] 2.2 Probar en un navegador los escenarios de la spec, el mouse, y que Géneros siga igual.
- [ ] 2.3 Probar en el celular que las sugerencias se elijan con el dedo, y con un lector de pantalla que se anuncie la marcada.
