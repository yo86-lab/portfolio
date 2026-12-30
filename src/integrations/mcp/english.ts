import type { Message } from '#/utils/fields'

export function english(text: Message) {
  return text({}, { locale: 'en' })
}
