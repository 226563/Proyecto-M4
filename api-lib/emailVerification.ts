import {
  GetIdentityVerificationAttributesCommand,
  type SESClient,
} from '@aws-sdk/client-ses'

export type SesEmailVerificationStatus = 'not-started' | 'pending' | 'verified'

export async function getSesEmailVerificationStatus(
  sesClient: SESClient,
  email: string,
): Promise<SesEmailVerificationStatus> {
  const result = await sesClient.send(
    new GetIdentityVerificationAttributesCommand({ Identities: [email] }),
  )
  const status = result.VerificationAttributes?.[email]?.VerificationStatus

  if (status === 'Success') return 'verified'
  if (status === 'Pending') return 'pending'
  return 'not-started'
}
