const ID_BYTE_LENGTH = 12

/** crypto.randomUUID는 https나 localhost에서만 쓸 수 있어, 같은 Wi-Fi의 휴대폰으로 열어도 동작하는 방식을 쓴다. */
export function createId() {
  const bytes = crypto.getRandomValues(new Uint8Array(ID_BYTE_LENGTH))
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('')
}
