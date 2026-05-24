const paths = {
  grid: 'M3 3h7v7H3V3Zm11 0h7v7h-7V3ZM3 14h7v7H3v-7Zm11 0h7v7h-7v-7Z',
  box: 'M21 8.5 12 3 3 8.5v7L12 21l9-5.5v-7ZM3.3 8.8 12 14l8.7-5.2M12 14v6.5',
  truck: 'M3 6h12v10H3V6Zm12 4h4l2 3v3h-6v-6ZM7 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4Zm11 0a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z',
  user: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm-8 9a8 8 0 0 1 16 0',
  chart: 'M4 19V5m0 14h16M8 16V9m4 7V6m4 10v-4',
  bell: 'M18 16v-5a6 6 0 0 0-12 0v5l-2 2h16l-2-2Zm-8 4h4',
  clock: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20Zm0-15v6l4 2',
  settings: 'M12 15.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7Zm8-3.5 2-1-2-4-2 .7a8 8 0 0 0-1.5-.9L16 4h-8l-.5 2.8a8 8 0 0 0-1.5.9L4 7l-2 4 2 1a8 8 0 0 0 0 2l-2 1 2 4 2-.7a8 8 0 0 0 1.5.9L8 22h8l.5-2.8a8 8 0 0 0 1.5-.9l2 .7 2-4-2-1a8 8 0 0 0 0-2Z',
  search: 'M10.5 18a7.5 7.5 0 1 1 5.3-2.2L21 21',
  plus: 'M12 5v14M5 12h14',
  logout: 'M10 17l5-5-5-5m5 5H3m10-9h6a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-6',
  refresh: 'M20 12a8 8 0 1 1-2.3-5.7M20 4v6h-6',
}

function Icon({ name, size = 18 }) {
  return (
    <svg className="icon" width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d={paths[name] || paths.grid} stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

export default Icon
