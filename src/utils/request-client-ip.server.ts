import { getRequestHeader, getRequestIP } from '@tanstack/react-start/server'

import { env } from '#/env'
import { clientIp } from '#/utils/client-ip'

export function requestClientIp() {
  return clientIp({
    trustedHeader: env.TRUST_PROXY_HEADER,
    readHeader: (name) => getRequestHeader(name),
    socketIp: getRequestIP(),
  })
}
