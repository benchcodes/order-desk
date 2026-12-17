// OrderDesk Hotkeys — content script on every http(s) page.
//
// On the OrderDesk tab it forwards the app's current bindings to the extension
// and passes relayed actions back to the page. On every other tab it listens
// for the bound keys and forwards them to the OrderDesk tab through the
// background worker, so the tracker updates without switching tabs.
//
// Key matching mirrors src/lib/shortcuts.js — keep the two in sync.

(() => {
  if (globalThis.__orderdeskHotkeysContentLoaded) return
  globalThis.__orderdeskHotkeysContentLoaded = true

  const APP_SOURCE = 'orderdesk-app'
  const EXTENSION_SOURCE = 'orderdesk-extension'
  const MAX_ACTIONS = 40

  const SHIFTED_DIGITS = {
    '!': '1',
    '@': '2',
    '#': '3',
    $: '4',
    '%': '5',
    '^': '6',
    '&': '7',
    '*': '8',
    '(': '9',
    ')': '0',
  }

  const MODIFIER_KEYS = new Set([
    'Shift',
    'Control',
    'Alt',
    'Meta',
    'AltGraph',
    'CapsLock',
    'OS',
  ])

  let isAppTab = false
  let actions = []
  let enabled = true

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

  function keyOf(event) {
    const key = typeof event.key === 'string' ? event.key : ''
    if (event.shiftKey && key === '/') return '?'
    return SHIFTED_DIGITS[key] ?? key.toLowerCase()
  }

  function matches(action, event) {
    const binding = action.binding
    if (
      binding.ctrl !== event.ctrlKey ||
      binding.alt !== event.altKey ||
      binding.shift !== event.shiftKey ||
      binding.meta !== event.metaKey
    ) {
      return false
    }

    const sameKey = event.code ? event.code === binding.code : keyOf(event) === binding.key
    if (!sameKey) return false
    if (!action.repeat && event.repeat) return false
    return true
  }

  function isActivationKey(event) {
    return (
      event.code === 'Space' ||
      event.code === 'Enter' ||
      event.key === ' ' ||
      event.key === 'Enter'
    )
  }

  function isBusyTarget(event) {
    const target = event.target
    if (!(target instanceof Element)) return false

    if (target.isContentEditable) return true
    if (target.closest('input, textarea, select, [contenteditable]:not([contenteditable="false"])')) {
      return true
    }
    if (isActivationKey(event)) {
      return Boolean(
        target.closest('button, a[href], summary, [role="button"], [role="link"], [role="textbox"]'),
      )
    }
    return false
  }

  function onKeyDown(event) {
    if (isAppTab || !enabled || actions.length === 0) return
    if (!event.isTrusted || event.isComposing || event.keyCode === 229) return
    if (MODIFIER_KEYS.has(event.key)) return
    if (isBusyTarget(event)) return

    for (const action of actions) {
      if (!matches(action, event)) continue

      event.preventDefault()
      event.stopPropagation()
      if (typeof event.stopImmediatePropagation === 'function') {
        event.stopImmediatePropagation()
      }

      chrome.runtime
        .sendMessage({ source: 'content', type: 'action', id: action.id })
        .catch(() => {})
      return
    }
  }

  window.addEventListener('keydown', onKeyDown, true)

  // The page announces its bindings whenever they load or change.
  window.addEventListener('message', (event) => {
    if (event.source !== window || event.origin !== window.location.origin) return
    const data = event.data
    if (!data || data.source !== APP_SOURCE || data.type !== 'bindings') return

    isAppTab = true
    chrome.runtime
      .sendMessage({
        source: 'orderdesk-app',
        type: 'bindings',
        actions: sanitizeActions(data.actions),
      })
      .catch(() => {})
  })

  // Background broadcasts new bindings or the enabled switch.
  chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    if (!message || typeof message !== 'object') return undefined

    if (message.type === 'orderdesk:state') {
      if (!isAppTab) {
        actions = sanitizeActions(message.actions)
        enabled = message.enabled !== false
      }
      return undefined
    }

    if (message.type === 'orderdesk:action') {
      if (!isAppTab || typeof message.id !== 'string') {
        // The old OrderDesk tab navigated away; let the worker clear state.
        sendResponse({ ok: false })
        return undefined
      }
      window.postMessage(
        { source: EXTENSION_SOURCE, type: 'action', id: message.id },
        window.location.origin,
      )
      sendResponse({ ok: true })
      return undefined
    }

    if (message.type === 'orderdesk:ping') {
      sendResponse({ ok: isAppTab })
      return undefined
    }

    return undefined
  })

  // Pull the current state when this page loads.
  chrome.runtime
    .sendMessage({ source: 'content', type: 'get-state' })
    .then((state) => {
      if (!state || isAppTab) return
      actions = sanitizeActions(state.actions)
      enabled = state.enabled !== false
    })
    .catch(() => {})

  // Ask an OrderDesk page that is already open to re-send its bindings (used
  // when the extension is installed into a tab that was loaded before it).
  window.postMessage({ source: EXTENSION_SOURCE, type: 'hello' }, window.location.origin)
})()
