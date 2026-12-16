import { cert, getApps, initializeApp } from 'firebase-admin/app'

export function getFirebaseAdminApp() {
  const existingApp = getApps().find((app) => app.name === 'email-summary')
  if (existingApp) return existingApp

  const serviceAccount = process.env.FIREBASE_SERVICE_ACCOUNT_JSON
  if (!serviceAccount) {
    throw new Error('Falta configurar FIREBASE_SERVICE_ACCOUNT_JSON.')
  }

  return initializeApp(
    { credential: cert(JSON.parse(serviceAccount)) },
    'email-summary',
  )
}
