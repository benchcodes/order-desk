# OrderDesk — Personal Tracker

A single-page React tracker with three things, stacked top to bottom:

1. **Timer** — start, pause, reset.
2. **Orders** — a big counter with minus and plus buttons.
3. **Disputes** — another counter with minus and plus buttons.

No tabs, no lists, no customer data. Just a simple personal tracker.

## Features

- Timer keeps running if you reload or switch tabs.
- Order and dispute counters save automatically and reset at the start of a new
  day. Each card also has a **Reset** link.
- Minus is disabled at 0, so counters never go negative.
- Dark theme by default with soft indigo and rose accents.
- Responsive layout: large touch targets on phones and a centered card stack on
  desktop.
- Everything is stored locally in `localStorage` — nothing leaves your device.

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
  components/   TimerCard, CounterCard, icons
  hooks/        timer, daily counters, localStorage state
  lib/          time and date formatting
  App.jsx       single-page layout
  index.css     styles and responsive rules
```

## Notes

- Counters reset automatically when the calendar day changes. To clear them
  early, use the Reset link on each card.
- To clear everything, including the timer, remove the `orderdesk.*` keys from
  the browser's local storage and reload.
