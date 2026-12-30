export interface ClientIpSource {
  trustedHeader?: string
  readHeader: (name: string) => string | undefined
  socketIp?: string
}

export const unknownClientIp = 'unknown'

const lastForwardedValue = (value: string) => value.split(',').at(-1)?.trim()

export function clientIp({
  trustedHeader,
  readHeader,
  socketIp,
}: ClientIpSource) {
  const forwarded = trustedHeader ? readHeader(trustedHeader) : undefined
  const fromHeader = forwarded ? lastForwardedValue(forwarded) : undefined

  return fromHeader || socketIp || unknownClientIp
}
