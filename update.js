// This page has a distinct pathname, never intercepted by older app shells.
// It does not open the workspace, clear storage or reload other clients.
const title = document.querySelector('h1')
const detail = document.querySelector('p')
const link = document.querySelector('#open')

function waitForState(worker, states) {
  return new Promise((resolve, reject) => {
    function changed() {
      if (!states.includes(worker.state) && worker.state !== 'redundant') return
      worker.removeEventListener('statechange', changed)
      if (worker.state === 'redundant') reject(new Error('Install failed'))
      else resolve()
    }
    worker.addEventListener('statechange', changed)
    changed()
  })
}

async function refresh() {
  const response = await fetch('./version.json?check=' + Date.now(), {
    cache: 'no-store',
  })
  if (!response.ok) throw Error('Version unavailable')
  const { version, build } = await response.json()
  if (!/^[a-f0-9]{8}$/.test(build) || !/^\d+\.\d+\.\d+$/.test(version))
    throw Error('Invalid release')
  title.textContent = 'Обновляем до версии ' + version + '…'
  detail.textContent = 'Загружаем файлы приложения.'
  const app = './?v=' + build
  if ('serviceWorker' in navigator) {
    const reg = await navigator.serviceWorker.register('./sw.js?v=' + build, {
      scope: './',
      updateViaCache: 'none',
    })
    const target = reg.installing ?? reg.waiting ?? reg.active
    await waitForState(target, ['installed', 'activating', 'activated'])
    if (target.state === 'installed') target.postMessage('quiet:activate')
    await waitForState(target, ['activated'])
    if (navigator.serviceWorker.controller !== target)
      throw Error('Worker not controlling the page')
  }
  // Check the actual HTML served to this browser, including its offline cache.
  const shell = await fetch(app, { cache: 'no-store' })
  if (
    !shell.ok ||
    !(await shell.text()).includes('name="quiet-build" content="' + build + '"')
  )
    throw Error('Wrong app version')
  title.textContent = 'Версия ' + version + ' готова'
  detail.textContent =
    'Сборка ' + build + ' · Номер версии виден внизу боковой панели.'
  link.textContent = 'Открыть Quiet Notes'
  link.href = app
  link.hidden = false
}
let timeout
Promise.race([
  refresh(),
  new Promise((_, reject) => {
    timeout = setTimeout(() => reject(Error('Timeout')), 30000)
  }),
])
  .catch(() => {
    title.textContent = 'Обновление не подтверждено'
    detail.textContent =
      'Проверьте подключение и попробуйте ещё раз через минуту. Очищать данные браузера не нужно.'
    link.href = './update.html?retry=' + Date.now()
    link.textContent = 'Попробовать снова'
    link.hidden = false
  })
  .finally(() => clearTimeout(timeout))
