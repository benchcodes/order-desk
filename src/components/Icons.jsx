function Svg({ size = 20, children, ...props }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      {...props}
    >
      {children}
    </svg>
  )
}

export function IconLogo(props) {
  return (
    <Svg {...props}>
      <path d="m4 7 2 2 3.5-4" />
      <path d="m4 15 2 2 3.5-4" />
      <path d="M12.5 7H20" />
      <path d="M12.5 15H20" />
    </Svg>
  )
}

export function IconClock(props) {
  return (
    <Svg {...props}>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3.2 1.9" />
    </Svg>
  )
}

export function IconOrders(props) {
  return (
    <Svg {...props}>
      <path d="M6.2 8h11.6l1 11.1a2 2 0 0 1-2 2.2H7.2a2 2 0 0 1-2-2.2L6.2 8Z" />
      <path d="M9 8V6a3 3 0 0 1 6 0v2" />
      <path d="M9.5 12.5h5" />
    </Svg>
  )
}

export function IconMail(props) {
  return (
    <Svg {...props}>
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="m3.5 7 8.5 6 8.5-6" />
    </Svg>
  )
}

export function IconDispute(props) {
  return (
    <Svg {...props}>
      <path d="M10.3 3.9 2.6 17.1A2 2 0 0 0 4.3 20h15.4a2 2 0 0 0 1.7-2.9L13.7 3.9a2 2 0 0 0-3.4 0Z" />
      <path d="M12 9v4.2" />
      <path d="M12 17h.01" />
    </Svg>
  )
}

export function IconPlay(props) {
  return (
    <Svg {...props}>
      <path d="M8 5.4v13.2L19 12 8 5.4Z" fill="currentColor" stroke="none" />
    </Svg>
  )
}

export function IconPause(props) {
  return (
    <Svg {...props}>
      <rect x="6.8" y="5" width="3.6" height="14" rx="1.2" fill="currentColor" stroke="none" />
      <rect x="13.6" y="5" width="3.6" height="14" rx="1.2" fill="currentColor" stroke="none" />
    </Svg>
  )
}

export function IconReset(props) {
  return (
    <Svg {...props}>
      <path d="M3.5 12a8.5 8.5 0 1 0 2.6-6.1L3.5 8.4" />
      <path d="M3.5 3.5v4.9h4.9" />
    </Svg>
  )
}

export function IconPlus(props) {
  return (
    <Svg {...props}>
      <path d="M12 5v14M5 12h14" />
    </Svg>
  )
}

export function IconMinus(props) {
  return (
    <Svg {...props}>
      <path d="M5 12h14" />
    </Svg>
  )
}

export function IconCalendar(props) {
  return (
    <Svg {...props}>
      <rect x="3.5" y="5" width="17" height="16" rx="2.5" />
      <path d="M8 3v4M16 3v4M3.5 10h17" />
    </Svg>
  )
}

export function IconEdit(props) {
  return (
    <Svg {...props}>
      <path d="M4 20l1.2-4.6L16.4 4.2a1.6 1.6 0 0 1 2.3 0l1.1 1.1a1.6 1.6 0 0 1 0 2.3L8.6 18.8 4 20Z" />
      <path d="m14.8 5.8 3.4 3.4" />
    </Svg>
  )
}
