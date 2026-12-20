if ('serviceWorker' in navigator) {
  const build = document.querySelector('meta[name="quiet-build"]')?.content
  const worker = build ? './sw.js?v=' + build : './sw.js'
  window.quietRegistration = navigator.serviceWorker
    .register(worker, { scope: './', updateViaCache: 'none' })
    .catch((error) => {
      console.warn('Не удалось обновить офлайн-копию интерфейса', error)
      return null
    })
}
