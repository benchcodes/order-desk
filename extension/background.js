// OrderDesk Hotkeys — background service worker.
//
// The OrderDesk tab sends its current shortcut bindings here. Every other tab
// asks for those bindings, captures matching key presses and forwards the
// action back to this worker, which relays it to the single OrderDesk tab.
// `chrome.storage.session` keeps that state across service-worker sleep.

const ENABLED_KEY = 'orderdesk.hotkeys.enabled'
const ACTIONS_KEY = 'orderdesk.hotkeys.actions'
const APP_TAB_KEY = 'orderdesk.hotkeys.appTabId'
const MAX_ACTIONS = 40

function sanitizeActions(raw) {
  if (!Array.isArray(raw)) return []

  const clean = []
  const seen = new Set()
  for (const item of raw.slice(0, MAX_ACTIONS)) {
    if (!item || typeof item !== 'object') continue

    const id = typeof item.id === 'string' ? item.id.slice(0, 64) : ''
    if (!id || seen.has(id)) continue

    const binding = item.binding
    if (!binding || typeof binding !== 'object') continue

    const code = typeof binding.code === 'string' ? binding.code.slice(0, 64) : ''
    if (!code) continue

    seen.add(id)
    clean.push({
      id,
      repeat: item.repeat !== false,
      binding: {
        code,
        key: typeof binding.key === 'string' ? binding.key.slice(0, 16) : '',
        ctrl: Boolean(binding.ctrl),
        alt: Boolean(binding.alt),
        shift: Boolean(binding.shift),
        meta: Boolean(binding.meta),
      },
    })
  }
  return clean
}

async function readState() {
  const [session, local] = await Promise.all([
    chrome.storage.session.get([ACTIONS_KEY, APP_TAB_KEY]),
    chrome.storage.local.get(ENABLED_KEY),
  ])
  const appTabId = session[APP_TAB_KEY]
  return {
    actions: sanitizeActions(session[ACTIONS_KEY]),
    appTabId: Number.isInteger(appTabId) ? appTabId : null,
    enabled: local[ENABLED_KEY] !== false,
  }
}

async function clearAppTab() {
  await chrome.storage.session.remove([ACTIONS_KEY, APP_TAB_KEY])
}

async function pingAppTab(appTabId) {
  if (!Number.isInteger(appTabId)) return false
  try {
    const response = await chrome.tabs.sendMessage(appTabId, { type: 'orderdesk:ping' })
    return Boolean(response && response.ok)
  } catch {
    return false
  }
}

async function broadcastState(state) {
  const message = {
    type: 'orderdesk:state',
    actions: state.actions,
    enabled: state.enabled,
  }
  const tabs = await chrome.tabs.query({})
  await Promise.allSettled(
    tabs.map((tab) =>
      Number.isInteger(tab.id) ? chrome.tabs.sendMessage(tab.id, message) : undefined,
    ),
  )
}

async function handleBindings(message, sender) {
  const tabId = sender.tab && sender.tab.id
  if (!Number.isInteger(tabId)) return { ok: false }

  const actions = sanitizeActions(message.actions)
  await chrome.storage.session.set({ [ACTIONS_KEY]: actions, [APP_TAB_KEY]: tabId })
  const state = await readState()
  await broadcastState(state)
  return { ok: true }
}

async function handleGetState() {
  const state = await readState()
  const connected = await pingAppTab(state.appTabId)
  if (!connected && state.appTabId !== null) {
    await clearAppTab()
    await broadcastState({ actions: [], enabled: state.enabled })
  }
  return {
    actions: connected ? state.actions : [],
    enabled: state.enabled,
    connected,
  }
}

async function handleAction(message, sender) {
  const id = typeof message.id === 'string' ? message.id : ''
  if (!id) return { delivered: false }

  const state = await readState()
  const fromTabId = sender.tab && sender.tab.id
  if (state.appTabId === null || fromTabId === state.appTabId) {
    return { delivered: false }
  }
  if (!state.actions.some((action) => action.id === id)) {
    return { delivered: false }
  }

  try {
    const response = await chrome.tabs.sendMessage(state.appTabId, {
      type: 'orderdesk:action',
      id,
    })
    return { delivered: Boolean(response && response.ok) }
  } catch {
    await clearAppTab()
    await broadcastState({ actions: [], enabled: state.enabled })
    return { delivered: false }
  }
}

async function handleGetStatus() {
  const state = await readState()
  const connected = await pingAppTab(state.appTabId)
  return {
    enabled: state.enabled,
    connected,
    count: connected ? state.actions.length : 0,
  }
}

async function handleSetEnabled(message) {
  const enabled = Boolean(message.enabled)
  await chrome.storage.local.set({ [ENABLED_KEY]: enabled })
  const state = await readState()
  await broadcastState({ actions: state.actions, enabled })
  return { ok: true, enabled }
}

async function forgetAppTab(tabId) {
  const state = await readState()
  if (state.appTabId !== tabId) return
  await clearAppTab()
  await broadcastState({ actions: [], enabled: state.enabled })
}

function respondWith(promise, sendResponse) {
  promise.then(sendResponse).catch((error) => {
    sendResponse({ ok: false, error: String(error) })
  })
}

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (!message || typeof message !== 'object') return false

  if (message.source === 'orderdesk-app' && message.type === 'bindings') {
    respondWith(handleBindings(message, sender), sendResponse)
    return true
  }

  if (message.source === 'content' && message.type === 'get-state') {
    respondWith(handleGetState(), sendResponse)
    return true
  }

  if (message.source === 'content' && message.type === 'action') {
    respondWith(handleAction(message, sender), sendResponse)
    return true
  }

  if (message.type === 'get-status') {
    respondWith(handleGetStatus(), sendResponse)
    return true
  }

  if (message.type === 'set-enabled') {
    respondWith(handleSetEnabled(message), sendResponse)
    return true
  }

  return false
})

chrome.tabs.onRemoved.addListener((tabId) => {
  forgetAppTab(tabId)
})

chrome.tabs.onUpdated.addListener((tabId, changeInfo) => {
  if (changeInfo.status === 'loading') {
    forgetAppTab(tabId)
  }
})
