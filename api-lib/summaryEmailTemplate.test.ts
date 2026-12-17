import { describe, expect, it } from 'vitest'
import { createSummaryEmailHtml } from './summaryEmailTemplate.js'

describe('plantilla HTML del resumen de tareas', () => {
  it('muestra el total de tareas y sus estados', () => {
    const html = createSummaryEmailHtml([
      { title: 'Comprar leche', completed: true },
      { title: 'Leer', completed: false },
    ])

    expect(html).toContain('Total')
    expect(html).toContain('Completadas')
    expect(html).toContain('Pendientes')
    expect(html).toContain('Comprar leche')
    expect(html).toContain('Leer')
  })

  it('escapa texto de tareas antes de insertarlo en el HTML', () => {
    const html = createSummaryEmailHtml([
      { title: '<script>alert("x")</script> & tarea', completed: false },
    ])

    expect(html).toContain('&lt;script&gt;alert(&quot;x&quot;)&lt;/script&gt; &amp; tarea')
    expect(html).not.toContain('<script>')
  })

  it('muestra un mensaje cuando no hay tareas', () => {
    const html = createSummaryEmailHtml([])

    expect(html).toContain('No tenés tareas guardadas.')
  })
})
