## 1. Base

- [x] 1.1 Migración `20261226000000_origen.sql`: columnas con sus checks, `importar_discos` y `fusionar_bandas`.
- [x] 1.2 Probar todas las migraciones y las dos funciones en una base descartable.
- [ ] 1.3 Aplicar la migración en Supabase, antes de publicar.

## 2. Lógica

- [x] 2.1 `origen.js`: valores, texto para mostrar y lectura de la planilla. Con tests.
- [x] 2.2 `catalogoContexto.jsx`: leer las columnas y guardarlas en el alta, la edición y la importación.
- [x] 2.3 `exportar.js` e `importar.js`: columnas Origen y Regalo de. Con tests de ida y vuelta.

## 3. Pantallas

- [x] 3.1 `FormDisco.jsx`: fecha en el alta, origen y "Regalo de" en "Más datos".
- [x] 3.2 `Iconos.jsx`: `IconoRegalo`. `Disco.jsx`: fila "Origen".
- [x] 3.3 `Importar.jsx`: el origen en la vista previa. `README.md` actualizado.

## 4. Cierre

- [x] 4.1 `npm test` y `npm run build` sin errores.
- [ ] 4.2 Probar en el celular: alta con otra fecha, regalo con y sin nombre, editar, sumar copia, exportar y reimportar.
