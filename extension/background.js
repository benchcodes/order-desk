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

// State changes arrive from several tabs at once (for example a reloading
// OrderDesk tab sends `get-state` before its page sends fresh bindings).
// Running every state operation through one queue keeps a stale cleanup from
// wiping bindings that were just saved.
let stateQueue = Promise.resolve()

function serialize(task) {
  const run = stateQueue.then(task, task)
  stateQueue = run.catch(() => {})
  return run
}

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

async function clearStaleAppTab(enabled) {
  await clearAppTab()
  await broadcastState({ actions: [], enabled })
}

function handleBindings(message, sender) {
  return serialize(async () => {
    const tabId = sender.tab && sender.tab.id
    if (!Number.isInteger(tabId)) return { ok: false }

    const actions = sanitizeActions(message.actions)
    await chrome.storage.session.set({ [ACTIONS_KEY]: actions, [APP_TAB_KEY]: tabId })
    const state = await readState()
    await broadcastState(state)
    return { ok: true }
  })
}

function handleGetState() {
  return serialize(async () => {
    const state = await readState()
    if (state.appTabId === null) {
      return { actions: [], enabled: state.enabled, connected: false }
    }

    const connected = await pingAppTab(state.appTabId)
    if (!connected) {
      await clearStaleAppTab(state.enabled)
      return { actions: [], enabled: state.enabled, connected: false }
    }
    return { actions: state.actions, enabled: state.enabled, connected: true }
  })
}

function handleAction(message, sender) {
  return serialize(async () => {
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
      if (!response || !response.ok) {
        await clearStaleAppTab(state.enabled)
        return { delivered: false }
      }
      return { delivered: true }
    } catch {
      await clearStaleAppTab(state.enabled)
      return { delivered: false }
    }
  })
}

function handleGetStatus() {
  return serialize(async () => {
    const state = await readState()
    const connected = await pingAppTab(state.appTabId)
    if (!connected && state.appTabId !== null) {
      await clearStaleAppTab(state.enabled)
    }
    return {
      enabled: state.enabled,
      connected,
      count: connected ? state.actions.length : 0,
    }
  })
}

function handleSetEnabled(message) {
  return serialize(async () => {
    const enabled = Boolean(message.enabled)
    await chrome.storage.local.set({ [ENABLED_KEY]: enabled })
    const state = await readState()
    await broadcastState({ actions: state.actions, enabled })
    return { ok: true, enabled }
  })
}

function forgetAppTab(tabId) {
  return serialize(async () => {
    const state = await readState()
    if (state.appTabId !== tabId) return
    await clearStaleAppTab(state.enabled)
  })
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

// A freshly installed extension cannot inject its content scripts into tabs
// that were already open. Attach them now so an existing OrderDesk tab
// connects without needing a manual refresh. The content script guards
// against running twice in the same tab.
async function injectIntoOpenTabs() {
  try {
    const tabs = await chrome.tabs.query({ url: ['http://*/*', 'https://*/*'] })
    await Promise.allSettled(
      tabs.map((tab) =>
        Number.isInteger(tab.id)
          ? chrome.scripting.executeScript({
              target: { tabId: tab.id, allFrames: true },
              files: ['content.js'],
            })
          : undefined,
      ),
    )
  } catch {
    // Some tabs (for example a just-closing tab) may reject injection.
  }
}

chrome.runtime.onInstalled.addListener((details) => {
  if (details.reason === 'install') injectIntoOpenTabs()
})

chrome.runtime.onStartup.addListener(() => {
  injectIntoOpenTabs()
})
