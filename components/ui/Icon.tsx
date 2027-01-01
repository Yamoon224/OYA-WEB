const paths = {
  star: 'M12 3l2.8 5.7 6.2.9-4.500 4.4 1.100 6.200L12 17.300l-5.600 2.900 1.100-6.200L3 9.600l6.200-.9L12 3Z',
  wifi: 'M2 9a15 15 0 0 1 20 0M5.5 12.5a10 10 0 0 1 13 0M9 16a5 5 0 0 1 6 0M12 19.5h.01',
  air_conditioning: 'M12 2v20M4 7l16 10M20 7L4 17M9 4l3 2 3-2M9 20l3-2 3 2',
  parking: 'M4 4h16v16H4zM10 17V8h3a2.5 2.5 0 0 1 0 5h-3',
  tv: 'M3 6h18v12H3zM8 21h8M9 3l3 3 3-3',
  projector: 'M3 9h18v8H3zM15 13a2 2 0 1 0 .01 0M7 13h3M6 17v2M18 17v2',
  screen: 'M3 4h18v12H3zM12 16v4M8 20h8',
  whiteboard: 'M4 4h16v11H4zM8 9l3 2 5-4M7 20l3-5M17 20l-3-5',
  desk: 'M3 9h18M5 9v11M19 9v11M13 13h6M8 9V5h8v4',
  coffee: 'M5 9h11v6a4 4 0 0 1-4 4H9a4 4 0 0 1-4-4V9ZM16 11h2a2.5 2.5 0 0 1 0 5h-2M8 3v3M12 3v3',
  kitchen: 'M6 3v7a2 2 0 0 0 4 0V3M8 12v9M17 21V3c-3 2-3 9 0 10',
  washing_machine: 'M5 3h14v18H5zM12 17a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM8 6h.01M11 6h.01',
  pool: 'M3 17c2-2 4 2 6 0s4 2 6 0 4 2 6 0M8 14V5a2 2 0 0 1 4 0M15 14V5a2 2 0 0 1 4 0M8 9h7',
  sound_system: 'M4 9h4l5-4v14l-5-4H4zM16 9a4 4 0 0 1 0 6M19 6a8 8 0 0 1 0 12',
  lighting: 'M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 11c.5.4.5 1 .5 1h6s0-.6.5-1A6 6 0 0 0 12 3Z',
  security: 'M12 3l8 3v6c0 5-3.5 8-8 9-4.500-1-8-4-8-9V6l8-3ZM9 12l2 2 4-4',
  accessible: 'M12 5a1 1 0 1 0 .01 0M9 9l4 1v5h4l2 5M9 13a5 5 0 1 0 6 6',
  bed: 'M3 19V6M3 15h18v4M3 11h8v4M11 9h6a4 4 0 0 1 4 4v2M7 9.500a1.500 1.500 0 1 0 .01 0',
  heart: 'M12 20s-8-4.9-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 9c0 6.100-8 11-8 11Z',
  share: 'M12 15V4M8 8l4-4 4 4M6 12H5v8h14v-8h-1',
  cube: 'M12 3l8 4.5v9L12 21l-8-4.5v-9L12 3ZM4 7.5l8 4.5 8-4.5M12 12v9',
  panorama: 'M3 6c6 2 12 2 18 0v12c-6-2-12-2-18 0V6ZM8 14l3-3 3 3 2-2 2 2',
  sun: 'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8ZM12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.500 17.500L19 19M19 5l-1.500 1.500M6.500 17.500L5 19',
  moon: 'M21 13A9 9 0 1 1 11 3a7 7 0 0 0 10 10Z',
  pin: 'M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.800 12 21 12 21ZM12 12a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5Z',
  people:
    'M9 11a3.500 3.500 0 1 0 0-7 3.500 3.500 0 0 0 0 7ZM2.500 20a6.500 6.500 0 0 1 13 0M16 4.500a3.500 3.500 0 0 1 0 6.500M18 14a6.500 6.500 0 0 1 3.500 6',
  clock: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18ZM12 7v5l3.500 2',
  check: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18ZM8 12l3 3 5-6',
  wallet: 'M3 6h17v14H3zM3 10h18M16 15h2',
  refresh: 'M4 12a8 8 0 0 1 14-5l2 2M20 4v5h-5M20 12a8 8 0 0 1-14 5l-2-2M4 20v-5h5',
  mail: 'M3 6h18v12H3zM3 7l9 7 9-7',
  home: 'M3 11l9-8 9 8M5 9.5V21h5v-6h4v6h5V9.5',
  taxi: 'M5 17h14v-5l-2-5H7l-2 5zM5 12h14M9 4h6v3H9zM7 17v2M17 17v2M8 14.500h1M15 14.500h1',
  search: 'M11 18a7 7 0 1 1 0-14 7 7 0 0 1 0 14ZM20 20l-4-4',
  calendar: 'M4 6h16v15H4zM4 10h16M8 3v5M16 3v5M9 15l2 2 4-4',
  user: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM4 21a8 8 0 0 1 16 0',
  userPlus: 'M10 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM3 21a7 7 0 0 1 14 0M19 8v6M16 11h6',
  login: 'M14 4h5v16h-5M3 12h11M10 8l4 4-4 4',
  logout: 'M10 4H5v16h5M9 12h11M16 8l4 4-4 4',
};

export type IconName = keyof typeof paths;

/** Decorative only: the text beside it carries the meaning. */
export function Icon({ name, className = 'size-5' }: { name: IconName; className?: string }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 24 24"
      className={`shrink-0 ${className}`}
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={paths[name]} />
    </svg>
  );
}
