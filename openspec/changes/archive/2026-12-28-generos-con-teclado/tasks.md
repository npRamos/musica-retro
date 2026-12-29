Issues de la rama: #45 · base: `main`
Revisado hasta: `3b50a9b5c77ffaa9d02e22f0434ae57fb248d1d0`

## 1. Teclado en «Agregar género»

- [x] 1.1 `Generos.jsx`: usar `useTecladoSugerencias` en `EditorGeneros`, con la marca en la lista y `aria-activedescendant`.
- [x] 1.2 Conservar el Enter sin marcar, sin agregar dos géneros cuando hay una opción marcada.

## 2. Cierre

- [x] 2.1 `npm test` y `npm run build` sin errores.
- [x] 2.2 Probar en un navegador los escenarios de la spec, el mouse y el toque, en la edición de una banda y en «Completar géneros».
- [ ] 2.3 Probar con un lector de pantalla que se anuncie la sugerencia marcada.
