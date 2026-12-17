import { bindingParts } from '../lib/shortcuts'

// Renders the key chips for a binding, e.g. ⇧ + 1 or Space.
// When `shortcutId` is given the chips are clickable anywhere in the app: the
// click is intercepted at the document level (see App) and opens the shortcut
// editor for that action instead of triggering the button they sit in.
export default function Keys({ binding, className = '', shortcutId }) {
  if (!binding) return null

  return (
    <span
      className={`keys ${className}`.trim()}
      data-shortcut={shortcutId || undefined}
      title={shortcutId ? 'Click to change this hotkey' : undefined}
    >
      {bindingParts(binding).map((part, index) => (
        <kbd key={index}>{part}</kbd>
      ))}
    </span>
  )
}
