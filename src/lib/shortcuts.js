// Shortcut metadata, default bindings and binding helpers.
//
// A binding looks like:
//   { code, key, ctrl, alt, shift, meta }
// `code` (KeyboardEvent.code) is the primary match so numbers and letters stay
// under the same fingers on any keyboard layout. `key` is the normalised
// fallback for events that arrive without a code. It is never shown in the UI;
// display labels come from `code`.
//
// `repeat: false` means holding the key down must not fire the action again.

const SHORTCUTS = [
  {
    id: 'timer-toggle',
    group: 'Timer',
    label: 'Start or pause',
    repeat: false,
    defaultBinding: { code: 'Space', key: ' ', shift: false },
  },
  {
    id: 'timer-reset',
    group: 'Timer',
    label: 'Reset the timer',
    repeat: false,
    defaultBinding: { code: 'Space', key: ' ', shift: true },
  },
  {
    id: 'orders-plus',
    group: 'Counters',
    label: 'Orders +1',
    defaultBinding: { code: 'Digit1', key: '1' },
  },
  {
    id: 'orders-minus',
    group: 'Counters',
    label: 'Orders −1',
    defaultBinding: { code: 'Digit1', key: '1', shift: true },
  },
  {
    id: 'disputes-plus',
    group: 'Counters',
    label: 'Disputes +1',
    defaultBinding: { code: 'Digit2', key: '2' },
  },
  {
    id: 'disputes-minus',
    group: 'Counters',
    label: 'Disputes −1',
    defaultBinding: { code: 'Digit2', key: '2', shift: true },
  },
  {
    id: 'emails-plus',
    group: 'Counters',
    label: 'Emails followed up +1',
    defaultBinding: { code: 'Digit3', key: '3' },
  },
  {
    id: 'emails-minus',
    group: 'Counters',
    label: 'Emails followed up −1',
    defaultBinding: { code: 'Digit3', key: '3', shift: true },
  },
  {
    id: 'current-emails-plus',
    group: 'Counters',
    label: 'Current emails +1',
    defaultBinding: { code: 'Digit4', key: '4' },
  },
  {
    id: 'current-emails-minus',
    group: 'Counters',
    label: 'Current emails −1',
    defaultBinding: { code: 'Digit4', key: '4', shift: true },
  },
  {
    id: 'help-toggle',
    group: 'Help',
    label: 'Show or hide this list',
    repeat: false,
    defaultBinding: { code: 'Slash', key: '?', shift: true },
  },
]

// ---------------------------------------------------------------- keys / codes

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

const SHIFTED_DIGIT_CODES = {
  '!': 'Digit1',
  '@': 'Digit2',
  '#': 'Digit3',
  $: 'Digit4',
  '%': 'Digit5',
  '^': 'Digit6',
  '&': 'Digit7',
  '*': 'Digit8',
  '(': 'Digit9',
  ')': 'Digit0',
}

const SYMBOL_CODES = {
  ' ': 'Space',
  '/': 'Slash',
  '?': 'Slash',
  '\\': 'Backslash',
  ',': 'Comma',
  '<': 'Comma',
  '.': 'Period',
  '>': 'Period',
  ';': 'Semicolon',
  ':': 'Semicolon',
  "'": 'Quote',
  '"': 'Quote',
  '[': 'BracketLeft',
  '{': 'BracketLeft',
  ']': 'BracketRight',
  '}': 'BracketRight',
  '-': 'Minus',
  _: 'Minus',
  '=': 'Equal',
  '+': 'Equal',
  '`': 'Backquote',
  '~': 'Backquote',
}

export function keyOf(event) {
  if (event.shiftKey && event.key === '/') return '?'
  return SHIFTED_DIGITS[event.key] ?? event.key.toLowerCase()
}

function codeFromKey(key) {
  if (key.length === 1) {
    if (/[a-z]/i.test(key)) return `Key${key.toUpperCase()}`
    if (/[0-9]/.test(key)) return `Digit${key}`
    if (SHIFTED_DIGIT_CODES[key]) return SHIFTED_DIGIT_CODES[key]
    if (SYMBOL_CODES[key]) return SYMBOL_CODES[key]
  }
  return key
}

function keyFromCode(code, shift) {
  if (code === 'Space') return ' '
  let match = /^Digit(\d)$/.exec(code)
  if (match) return match[1]
  match = /^Key([A-Z])$/.exec(code)
  if (match) return match[1].toLowerCase()
  if (code === 'Slash') return shift ? '?' : '/'
  return code.toLowerCase()
}

const CODE_LABELS = {
  Space: 'Space',
  Enter: 'Enter',
  Escape: 'Esc',
  Tab: 'Tab',
  Backspace: 'Backspace',
  Delete: 'Del',
  Insert: 'Ins',
  Home: 'Home',
  End: 'End',
  PageUp: 'PgUp',
  PageDown: 'PgDn',
  ArrowUp: '↑',
  ArrowDown: '↓',
  ArrowLeft: '←',
  ArrowRight: '→',
  Slash: '/',
  Backslash: '\\',
  Comma: ',',
  Period: '.',
  Semicolon: ';',
  Quote: "'",
  BracketLeft: '[',
  BracketRight: ']',
  Minus: '-',
  Equal: '=',
  Backquote: '`',
  NumpadAdd: 'Num +',
  NumpadSubtract: 'Num −',
  NumpadMultiply: 'Num *',
  NumpadDivide: 'Num /',
  NumpadDecimal: 'Num .',
  NumpadEnter: 'Num Enter',
}

export function codeLabel(code) {
  if (CODE_LABELS[code]) return CODE_LABELS[code]

  let match = /^Key([A-Z])$/.exec(code)
  if (match) return match[1]
  match = /^Digit(\d)$/.exec(code)
  if (match) return match[1]
  match = /^Numpad(\d)$/.exec(code)
  if (match) return `Num ${match[1]}`
  match = /^F(\d{1,2})$/.exec(code)
  if (match) return `F${match[1]}`
  return code
}

// -------------------------------------------------------------------- bindings

export function normalizeBinding(value) {
  if (!value || typeof value !== 'object') return null

  const code = typeof value.code === 'string' ? value.code : ''
  if (!code) return null

  const shift = Boolean(value.shift)
  const key =
    typeof value.key === 'string' && value.key.length > 0
      ? value.key
      : keyFromCode(code, shift)

  return {
    code,
    key,
    ctrl: Boolean(value.ctrl),
    alt: Boolean(value.alt),
    shift,
    meta: Boolean(value.meta),
  }
}

export function bindingFromEvent(event) {
  return {
    code: event.code || codeFromKey(event.key),
    key: keyOf(event),
    ctrl: event.ctrlKey,
    alt: event.altKey,
    shift: event.shiftKey,
    meta: event.metaKey,
  }
}

export function sameBinding(a, b) {
  if (!a || !b) return false
  return (
    a.code === b.code &&
    Boolean(a.shift) === Boolean(b.shift) &&
    Boolean(a.ctrl) === Boolean(b.ctrl) &&
    Boolean(a.alt) === Boolean(b.alt) &&
    Boolean(a.meta) === Boolean(b.meta)
  )
}

// Returns the id of another shortcut already using `binding`, or null.
export function findConflict(bindings, id, binding) {
  for (const [otherId, other] of Object.entries(bindings)) {
    if (otherId === id || !other) continue
    if (sameBinding(other, binding)) return otherId
  }
  return null
}

// ------------------------------------------------------------------- display

const ARIA_MODIFIERS = [
  ['ctrl', 'Control'],
  ['alt', 'Alt'],
  ['shift', 'Shift'],
  ['meta', 'Meta'],
]

// The kbd chips for a binding, e.g. ['⇧', '1'].
export function bindingParts(binding) {
  if (!binding) return []

  // Shift + / is the question mark key; show it as the single key it is.
  if (
    binding.shift &&
    binding.code === 'Slash' &&
    !binding.ctrl &&
    !binding.alt &&
    !binding.meta
  ) {
    return ['?']
  }

  const parts = []
  if (binding.ctrl) parts.push('Ctrl')
  if (binding.alt) parts.push('Alt')
  if (binding.shift) parts.push('⇧')
  if (binding.meta) parts.push('⌘')
  parts.push(codeLabel(binding.code))
  return parts
}

// The value for aria-keyshortcuts, e.g. "Shift+Space".
export function bindingAria(binding) {
  if (!binding) return undefined

  const parts = ARIA_MODIFIERS.filter(([flag]) => binding[flag]).map(
    ([, name]) => name,
  )
  parts.push(codeLabel(binding.code))
  return parts.join('+')
}

// ---------------------------------------------------------------- the registry

const PREPARED = SHORTCUTS.map((shortcut) => ({
  ...shortcut,
  defaultBinding: normalizeBinding(shortcut.defaultBinding),
}))

const BY_ID = new Map(PREPARED.map((shortcut) => [shortcut.id, shortcut]))

const GROUPS = PREPARED.reduce((groups, shortcut) => {
  const existing = groups.find((group) => group.name === shortcut.group)
  if (existing) {
    existing.items.push(shortcut)
  } else {
    groups.push({ name: shortcut.group, items: [shortcut] })
  }
  return groups
}, [])

export function getShortcut(id) {
  return BY_ID.get(id)
}

export function getShortcuts() {
  return PREPARED
}

export function getShortcutGroups() {
  return GROUPS
}

export function getDefaultBinding(id) {
  return BY_ID.get(id)?.defaultBinding
}
