if ('serviceWorker' in navigator) {
  window.quietRegistration = navigator.serviceWorker
    .register('./sw.js', { scope: './', updateViaCache: 'none' })
    .catch((error) => {
      console.warn('Не удалось обновить офлайн-копию интерфейса', error)
      return null
    })
}
