export interface SummaryEmailTask {
  title: string
  completed: boolean
}

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (character) => {
    const entities: Record<string, string> = {
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;',
    }

    return entities[character]
  })
}

export function createSummaryEmailHtml(todos: SummaryEmailTask[]): string {
  const completedCount = todos.filter((todo) => todo.completed).length
  const pendingCount = todos.length - completedCount
  const taskRows =
    todos.length > 0
      ? todos
          .map((todo) => {
            const status = todo.completed ? 'Completada' : 'Pendiente'
            const statusColor = todo.completed ? '#065f46' : '#79520d'
            const statusBackground = todo.completed ? '#ecfdf5' : '#fff0c2'

            return `
              <tr>
                <td style="padding: 12px 14px; border-bottom: 1px solid #eadfda; color: #0f172a; font-size: 15px; line-height: 1.5;">
                  <span style="display: inline-block; margin-right: 8px; padding: 3px 8px; border-radius: 12px; background: ${statusBackground}; color: ${statusColor}; font-size: 11px; font-weight: 700; text-transform: uppercase; vertical-align: 1px;">
                    ${status}
                  </span>
                  ${escapeHtml(todo.title)}
                </td>
              </tr>`
          })
          .join('')
      : `
          <tr>
            <td style="padding: 16px 14px; color: #475569; font-size: 15px;">
              No tenés tareas guardadas.
            </td>
          </tr>`

  return `<!doctype html>
<html lang="es">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Resumen de tus tareas</title>
  </head>
  <body style="margin: 0; padding: 0; background-color: #fff8f8; color: #0f172a; font-family: 'Trebuchet MS', 'Arial Rounded MT Bold', Arial, sans-serif;">
    <div style="display: none; max-height: 0; overflow: hidden; opacity: 0; color: transparent;">
      Tu resumen: ${todos.length} tareas, ${completedCount} completadas y ${pendingCount} pendientes.
    </div>
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color: #fff8f8;">
      <tr>
        <td align="center" style="padding: 28px 12px;">
          <table role="presentation" width="600" cellspacing="0" cellpadding="0" border="0" style="width: 100%; max-width: 600px; border: 1px solid #eadfda; border-radius: 18px; background-color: #ffffff;">
            <tr>
              <td style="padding: 24px 28px; border-radius: 17px 17px 0 0; background-color: #f2bfd0; text-align: center;">
                <div style="color: #542b3b; font-size: 14px; font-weight: 700; letter-spacing: 1px;">
                  MATECODE
                </div>
                <h1 style="margin: 8px 0 0; color: #0f172a; font-size: 25px; line-height: 1.3;">
                  Resumen de tus tareas
                </h1>
              </td>
            </tr>
            <tr>
              <td style="padding: 24px 28px 10px; font-size: 15px; line-height: 1.6;">
                Este es el resumen actual de tus tareas:
              </td>
            </tr>
            <tr>
              <td style="padding: 8px 20px 20px;">
                <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
                  <tr>
                    <td width="33%" align="center" style="padding: 12px 5px; border: 1px solid #d994ab; border-radius: 12px; background-color: #fff4f7;">
                      <div style="color: #475569; font-size: 12px;">Total</div>
                      <div style="padding-top: 3px; color: #542b3b; font-size: 21px; font-weight: 700;">${todos.length}</div>
                    </td>
                    <td width="8"></td>
                    <td width="33%" align="center" style="padding: 12px 5px; border: 1px solid #a7d7c5; border-radius: 12px; background-color: #f0fbf6;">
                      <div style="color: #475569; font-size: 12px;">Completadas</div>
                      <div style="padding-top: 3px; color: #065f46; font-size: 21px; font-weight: 700;">${completedCount}</div>
                    </td>
                    <td width="8"></td>
                    <td width="33%" align="center" style="padding: 12px 5px; border: 1px solid #e4cf8b; border-radius: 12px; background-color: #fff9e8;">
                      <div style="color: #475569; font-size: 12px;">Pendientes</div>
                      <div style="padding-top: 3px; color: #79520d; font-size: 21px; font-weight: 700;">${pendingCount}</div>
                    </td>
                  </tr>
                </table>
              </td>
            </tr>
            <tr>
              <td style="padding: 0 20px 22px;">
                <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="border: 1px solid #eadfda; border-radius: 12px; background-color: #f2e8d8;">
                  ${taskRows}
                </table>
              </td>
            </tr>
            <tr>
              <td style="padding: 16px 24px; border-top: 1px solid #eadfda; color: #64748b; font-size: 12px; text-align: center;">
                Enviado automáticamente por MateCode
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`
}
