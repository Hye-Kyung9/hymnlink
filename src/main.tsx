import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'

import { App } from '@/app/App'
import { useFavoritesStore } from '@/stores/favoritesStore'
import { useSetlistsStore } from '@/stores/setlistsStore'
import { syncAcrossTabs } from '@/stores/syncAcrossTabs'
import '@/styles/globals.css'

const rootElement = document.getElementById('root')

if (!rootElement) {
  throw new Error('#root 요소를 찾을 수 없습니다.')
}

syncAcrossTabs(useFavoritesStore)
syncAcrossTabs(useSetlistsStore)

createRoot(rootElement).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
