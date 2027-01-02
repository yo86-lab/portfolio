import { AsyncLocalStorage } from 'node:async_hooks'

const nonceStorage = new AsyncLocalStorage<string>()

export function runWithCspNonce<TResult>(
  nonce: string,
  callback: () => TResult,
) {
  return nonceStorage.run(nonce, callback)
}

export function currentCspNonce() {
  return nonceStorage.getStore()
}
