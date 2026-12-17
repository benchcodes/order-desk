# OrderDesk — Personal Tracker

A single-page React tracker with a timer and activity counters, stacked top to bottom:

1. **Timer** — start, pause, reset.
2. **Orders** — a big counter with minus and plus buttons.
3. **Disputes** — another counter with minus and plus buttons.
4. **Emails Followed Up** — a counter for email follow-ups.
5. **Current Emails** — a counter for emails currently in progress; use − / +
   or click the number and type a value.

No tabs, no customer data. Just a simple personal tracker.

## Features

- Timer keeps running if you reload or switch tabs.
- All counters save automatically and keep their value until you clear them.
  Nothing resets at midnight. Each counter card has a **Reset** link.
- Current Emails works like the other counters, and its number is editable:
  click it, type digits, and press Enter or click away. Arrow up/down step it by
  one while the field is focused. Minus stays disabled at 0.
- Minus is disabled at 0, so counters never go negative.
- Dark theme by default with soft indigo and rose accents.
- Responsive layout: large touch targets on phones and a centered card stack on
  desktop.
- Everything is stored locally in `localStorage` — nothing leaves your device.
- Full keyboard control — see below.

## Keyboard shortcuts

| Keys | Action |
| --- | --- |
| `Space` | Start or pause the timer |
| `Shift` + `Space` | Reset the timer |
| `1` / `Shift` + `1` | Orders +1 / −1 |
| `2` / `Shift` + `2` | Disputes +1 / −1 |
| `3` / `Shift` + `3` | Emails followed up +1 / −1 |
| `4` / `Shift` + `4` | Current emails +1 / −1 |
| `?` | Show or hide the shortcut list |

Hold a number key to count up quickly. The Reset buttons stay mouse/tap only so
a stray keypress can never wipe a count. Shortcuts are ignored while typing in
the Current Emails number field, and combos that include Ctrl, Cmd or Alt only
fire when that is how you bound them, so browser shortcuts keep working.

### Changing the shortcuts

The **Keyboard shortcuts** list starts open at the bottom of the page. Click
any shortcut row (or any key chip shown on a card), then press the new combo.

- The shortcut list opens and starts listening as soon as you click a key chip
  on a card, without triggering that card's button.
- A modified shortcut shows a small reset icon next to it; **Reset all** at the
  bottom of the list restores every default.
- If a combo is already taken, the list says which action uses it and keeps
  waiting — press another combo or `Esc` to cancel.
- `Esc` always cancels recording. Combos the browser reserves for itself (such
  as `Ctrl+W` or `Ctrl+T`) cannot be captured or intercepted.
- Custom bindings are saved under `orderdesk.hotkeys.v1` in `localStorage` and
  stay in sync across tabs. Keys shown on the buttons and cards update to match.

### Using hotkeys from other tabs

Browsers deliberately stop a web page from seeing keys pressed while you are
in a different tab. The small companion extension in `extension/` covers that:
it watches for your OrderDesk shortcuts on any website tab and relays them to
the OrderDesk tab in the background, without switching you back.

One-time setup in Chrome or Edge:

1. Open `chrome://extensions` (or `edge://extensions`).
2. Turn on **Developer mode**.
3. Click **Load unpacked** and choose the `extension` folder inside this
   project.
4. If the OrderDesk tab was already open, the extension attaches to it
   automatically. Click the extension's toolbar icon to see it report
   **Active on every tab** (if it still says waiting, refresh the tab).

How it behaves:

- It uses the shortcuts currently set in OrderDesk, including any you rebind
  later. If you reload or update the extension, refresh the OrderDesk tab.
- It never fires while you are typing in a text field or on a focused
  button/link, and it skips the `?` list toggle so `?` keeps typing normally
  on other sites.
- Uses the same exact-modifier matching as the app, so `1` will not fire on
  `Shift+1` unless you bound it that way.
- The toolbar popup has an on/off switch for cross-tab capture. Browser-reserved
  combos (such as `Ctrl+W` or `Ctrl+T`) still cannot be intercepted.
- Keep at least one OrderDesk tab open; when none is open, nothing is captured.
  Other open OrderDesk tabs still update automatically through `localStorage`.

### Using more than one Chrome profile

Chrome keeps each profile (each signed-in account) separate, including its
extensions and its `localStorage`. An unpacked extension loaded in one profile
is not available in another.

To use the hotkeys in another profile, switch to that profile and repeat the
one-time setup above, choosing the same `extension` folder. You do not need to
copy the folder or create a second copy.

Counts and custom shortcut bindings are stored per profile, so each profile
keeps its own OrderDesk data. Sharing that data across profiles would need a
separate sync feature.

## Getting started

```bash
cd order-desk
npm install
npm run dev
```

Open the local URL Vite prints (usually http://localhost:5173).

Production build:

```bash
npm run build
npm run preview
```

## Project structure

```
src/
  components/   TimerCard, CounterCard, CurrentEmailsCard, shortcuts list, icons
  hooks/        timer, daily counters, localStorage state, hotkeys + bindings
  lib/          time and date formatting, shortcut definitions
  App.jsx       single-page layout
  index.css     styles and responsive rules
extension/      Chrome/Edge companion for hotkeys in other browser tabs
```

## Notes

- Counts never reset on their own, including when the clock passes midnight.
  To clear a count, use the Reset link on its card.
- Counts are written to `localStorage` the moment they change — a + / − tap, a
  typed Current Emails value or a hotkey — so closing the page right after
  cannot lose anything.
- Multiple tabs stay in sync; a second tab can no longer roll a newer count back.
- The dev server is pinned to `http://localhost:5173` (`strictPort: true`).
  Browsers store data per address, so open the app from that exact address,
  in the same browser, every time. A different port, `127.0.0.1` instead of
  `localhost`, another browser, or a private window starts with empty counts.
- To clear everything, including the timer, remove the `orderdesk.*` keys from
  the browser's local storage and reload.
