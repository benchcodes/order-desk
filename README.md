# OrderDesk — Personal Tracker

A single-page React tracker with a timer and activity counters, stacked top to bottom:

1. **Timer** — start, pause, reset.
2. **Orders** — a big counter with minus and plus buttons.
3. **Disputes** — another counter with minus and plus buttons.
4. **Emails Followed Up** — a counter for email follow-ups.
5. **Updated Orders** — independent Success and Failed counters.

No tabs, no lists, no customer data. Just a simple personal tracker.

## Features

- Timer keeps running if you reload or switch tabs.
- All counters save automatically and keep their value until you clear them.
  Nothing resets at midnight. Each counter card has a **Reset** link; the
  Updated Orders card resets both outcome counts together.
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

- Counts never reset on their own, including when the clock passes midnight.
  To clear a count, use the Reset link on its card.
- Counts are written to `localStorage` the moment you tap + or −, so closing the
  page right after a tap cannot lose them.
- Multiple tabs stay in sync; a second tab can no longer roll a newer count back.
- The dev server is pinned to `http://localhost:5173` (`strictPort: true`).
  Browsers store data per address, so open the app from that exact address,
  in the same browser, every time. A different port, `127.0.0.1` instead of
  `localhost`, another browser, or a private window starts with empty counts.
- To clear everything, including the timer, remove the `orderdesk.*` keys from
  the browser's local storage and reload.
