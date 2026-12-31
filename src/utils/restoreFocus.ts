export const MAIN_CONTENT_ID = 'main-content'

/** 키보드 초점을 원래 요소로 되돌린다. 그 요소가 화면에서 사라졌으면 본문으로 옮긴다. */
export function restoreFocus(element: Element | null) {
  const target =
    element instanceof HTMLElement && element.isConnected
      ? element
      : document.getElementById(MAIN_CONTENT_ID)
  target?.focus({ preventScroll: true })
}
