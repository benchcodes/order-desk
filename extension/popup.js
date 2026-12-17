const toggle = document.getElementById('enabled')
const status = document.getElementById('status')
const hint = document.getElementById('hint')

async function refresh() {
  let info = null
  try {
    info = await chrome.runtime.sendMessage({ type: 'get-status' })
  } catch {
    info = null
  }

  const enabled = !info || info.enabled !== false
  toggle.checked = enabled

  if (info && info.connected) {
    if (enabled) {
      status.textContent = 'Active on every tab'
      status.className = 'status ok'
    } else {
      status.textContent = 'Paused'
      status.className = 'status wait'
    }
    hint.textContent = `${info.count} shortcuts synced from your OrderDesk tab.`
    return
  }

  status.textContent = 'Waiting for OrderDesk'
  status.className = 'status wait'
  hint.textContent =
    'Open OrderDesk in a tab. If it was already open when you installed or reloaded the extension, refresh that tab.'
}

toggle.addEventListener('change', async () => {
  try {
    await chrome.runtime.sendMessage({ type: 'set-enabled', enabled: toggle.checked })
  } catch {
    // The worker may be restarting; refresh shows the real state.
  }
  await refresh()
})

refresh()
setInterval(refresh, 1500)
