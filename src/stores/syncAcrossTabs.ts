interface PersistedStore {
  persist: {
    getOptions: () => { name?: string }
    rehydrate: () => Promise<void> | void
  }
}

/** 다른 탭에서 저장한 내용을 가져온다. 하지 않으면 오래된 탭이 저장할 때 다른 탭의 변경을 덮어쓴다. */
export function syncAcrossTabs(store: PersistedStore) {
  window.addEventListener('storage', ({ key }) => {
    if (key === store.persist.getOptions().name) void store.persist.rehydrate()
  })
}
