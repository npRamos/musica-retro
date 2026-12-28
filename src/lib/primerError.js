// Lleva al primer campo con error de un formulario: abre la sección plegada que lo tenga, lo centra y le da el foco.
// Los campos lo marcan con aria-invalid. En un grupo de botones (Segmentado), el foco va al primero.
export function irAlPrimerError(formulario) {
  const campo = formulario.querySelector('[aria-invalid="true"]')
  if (!campo) return
  const seccion = campo.closest('details')
  if (seccion) seccion.open = true
  const conFoco = campo.matches('input') ? campo : campo.querySelector('button')
  conFoco?.focus({ preventScroll: true })
  campo.scrollIntoView({ block: 'center' })
}
