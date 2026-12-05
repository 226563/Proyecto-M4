import { auth, db } from './services/firebase'

function getFirebaseConnectionInfo() {
  try {
    const configuredProjectId = auth.app.options.projectId
    const isFirestoreReady = Boolean(db)

    if (!configuredProjectId || !isFirestoreReady) {
      return {
        status: 'error' as const,
        projectName: '',
        errorMessage: 'No se pudo verificar la conexión con Firebase.',
      }
    }

    return {
      status: 'connected' as const,
      projectName: configuredProjectId,
      errorMessage: '',
    }
  } catch (error) {
    return {
      status: 'error' as const,
      projectName: '',
      errorMessage: error instanceof Error ? error.message : 'Error desconocido al conectar.',
    }
  }
}

function App() {
  const connection = getFirebaseConnectionInfo()

  return (
    <main style={{ fontFamily: 'system-ui, sans-serif', maxWidth: '640px', margin: '3rem auto', padding: '0 1rem' }}>
      <h1>Gestor de Tareas</h1>
      <p>Verificación de conexión inicial con la nube (Etapa 2):</p>

      {connection.status === 'connected' ? (
        <div style={{ padding: '1rem', borderRadius: '8px', background: '#ecfdf5', color: '#065f46' }}>
          <strong>Conexión exitosa con Firebase</strong>
          <p style={{ margin: '0.5rem 0 0' }}>
            Proyecto conectado: <code>{connection.projectName}</code> (Authentication y Firestore listos).
          </p>
        </div>
      ) : (
        <div style={{ padding: '1rem', borderRadius: '8px', background: '#fef2f2', color: '#991b1b' }}>
          <strong>Error de conexión:</strong> {connection.errorMessage}
        </div>
      )}
    </main>
  )
}

export default App
