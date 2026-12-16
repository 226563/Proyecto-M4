import { SESClient } from '@aws-sdk/client-ses'

export function createSesClient(): SESClient {
  const region = process.env.AWS_REGION
  const accessKeyId = process.env.AWS_ACCESS_KEY_ID
  const secretAccessKey = process.env.AWS_SECRET_ACCESS_KEY

  if (!region || !accessKeyId || !secretAccessKey) {
    throw new Error('Falta configurar una o más variables de AWS SES.')
  }

  return new SESClient({
    region,
    credentials: { accessKeyId, secretAccessKey },
  })
}
