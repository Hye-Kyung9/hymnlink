import { useEffect, useRef } from 'react'

/** 마지막 호출 뒤 delayMs 동안 새 호출이 없을 때만 실행한다. 화면을 떠나면 취소한다. */
export function useDebouncedCallback<Args extends unknown[]>(
  callback: (...args: Args) => void,
  delayMs: number,
) {
  const timerRef = useRef<number | undefined>(undefined)

  useEffect(() => () => window.clearTimeout(timerRef.current), [])

  return (...args: Args) => {
    window.clearTimeout(timerRef.current)
    timerRef.current = window.setTimeout(() => callback(...args), delayMs)
  }
}
