import { fechaLocal, limpiarLinkSpotify, ordenarDiscos } from './catalogo.js'
import { estadoDe, textoEstado } from './estado.js'
import { FORMATOS, formatosConDiscos, nombre, singular } from './formatos.js'
import { ORIGENES } from './origen.js'
import { normalizar } from './texto.js'

// Planilla CSV (para Excel en español y Google Sheets) y texto para copiar o mandar por WhatsApp.

// Todo o un formato (los que se ofrecen siempre, y los demás si hay discos): { todo: 'Todo', vinilo: 'Vinilos', … }.
export const alcancesDe = (discos) => ({ todo: 'Todo', ...Object.fromEntries(formatosConDiscos(discos).map((f) => [f, nombre(f)])) })
const textoAlcance = (alcance) => (alcance === 'todo' ? 'Todo' : nombre(alcance))
// En el nombre del archivo: "todo", "vinilos", "cds".
const slugAlcance = (alcance) => normalizar(textoAlcance(alcance))

const deAlcance = (discos, alcance) => (alcance === 'todo' ? discos : discos.filter((d) => d.formato === alcance))
// Por banda y, dentro de cada una, por año y título: como la discografía en la app.
const ordenados = (discos, bandasPorId) => ordenarDiscos(discos, 'az', bandasPorId)

// ─── CSV ────────────────────────────────────────────────────────────────
export const COLUMNAS = ['Banda', 'Disco', 'Formato', 'Copias', 'Año', 'Cargado', 'Spotify', 'Estado', 'Observación', 'Origen', 'Regalo de']

// RFC 4180: entre comillas si tiene ; comillas o salto de línea, con las comillas duplicadas.
export function celdaCsv(valor) {
  const texto = valor == null ? '' : String(valor)
  return /[;"\r\n]/.test(texto) ? `"${texto.replaceAll('"', '""')}"` : texto
}

export function fechaCsv(fecha) {
  const [a, m, d] = fechaLocal(fecha).split('-')
  return `${d}/${m}/${a}`
}

// BOM + ";" + CRLF: Excel en español lo abre en columnas y con las tildes bien.
export function generarCsv(discos, bandasPorId, alcance = 'todo') {
  const filas = ordenados(deAlcance(discos, alcance), bandasPorId).map((d) => [
    bandasPorId.get(d.banda_id)?.nombre ?? '',
    d.titulo,
    FORMATOS[d.formato]?.csv ?? d.formato,
    d.copias,
    d.anio ?? '',
    fechaCsv(d.fecha_carga),
    limpiarLinkSpotify(d.spotify_url) ?? '',
    textoEstado(estadoDe(d)),
    d.observacion ?? '',
    ORIGENES[d.origen] ?? '',
    d.regalo_de ?? '',
  ])
  return `﻿${[COLUMNAS, ...filas].map((fila) => fila.map(celdaCsv).join(';')).join('\r\n')}\r\n`
}

export const nombreArchivo = (alcance, hoy = new Date()) => `musica-retro-${slugAlcance(alcance)}-${fechaLocal(hoy)}.csv`

// ─── Texto ──────────────────────────────────────────────────────────────
const linea = (d, conFormato) =>
  `• ${d.titulo}${d.anio ? ` (${d.anio})` : ''}${conFormato ? ` · ${singular(d.formato)}` : ''}${d.copias > 1 ? ` ×${d.copias}` : ''}`

// Bandas en negrita (sintaxis de WhatsApp), un disco por línea. El formato va solo si se mezclan formatos.
export function textoCatalogo(discos, bandasPorId, alcance = 'todo') {
  const lista = ordenados(deAlcance(discos, alcance), bandasPorId)
  const bloques = []
  for (const d of lista) {
    const banda = bandasPorId.get(d.banda_id)?.nombre ?? ''
    if (bloques.at(-1)?.banda !== banda) bloques.push({ banda, lineas: [] })
    bloques.at(-1).lineas.push(linea(d, alcance === 'todo'))
  }
  return [`*Música Retro* · ${textoAlcance(alcance)} (${lista.length})`, ...bloques.map((b) => `*${b.banda}*\n${b.lineas.join('\n')}`)].join('\n\n')
}

// Los discos de una banda, de todos los formatos.
export function textoBanda(banda, discos) {
  const suyos = ordenados(
    discos.filter((d) => d.banda_id === banda.id),
    new Map([[banda.id, banda]]),
  )
  return `*${banda.nombre}*\n${suyos.map((d) => linea(d, true)).join('\n')}`
}

// WhatsApp acepta hasta 65.536 caracteres por mensaje; se deja margen.
export const LIMITE_WHATSAPP = 60000
export const enlaceWhatsapp = (texto) => `https://wa.me/?text=${encodeURIComponent(texto)}`
