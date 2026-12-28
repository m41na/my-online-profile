interface IconProps {
  name: string;
  class?: string;
  size?: number;
}

const paths: Record<string, string> = {
  layers: 'M12 3 2.5 7.8 12 12.6l9.5-4.8L12 3ZM2.5 12.5 12 17.3l9.5-4.8M2.5 16.8 12 21.6l9.5-4.8',
  refresh: 'M20 11a8 8 0 0 0-14.9-3M4 4v4h4M4 13a8 8 0 0 0 14.9 3M20 20v-4h-4',
  stream: 'M4 7h9a4 4 0 0 1 4 4v0a4 4 0 0 0 4 4h-1M4 17h4M14 17h7M4 12h2',
  chip: 'M9 9h6v6H9zM5 5h14v14H5zM9 2v3M15 2v3M9 19v3M15 19v3M2 9h3M2 15h3M19 9h3M19 15h3',
  arrowRight: 'M4 12h16m-6-6 6 6-6 6',
  arrowUpRight: 'M7 17 17 7M8 7h9v9',
  arrowLeft: 'M20 12H4m6-6-6 6 6 6',
  check: 'M5 12.5l4.5 4.5L19 7.5',
  mail: 'M3 6h18v12H3zM3 7l9 6 9-6',
  phone: 'M5 4h4l2 5-2.5 1.5a12 12 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2Z',
  pin: 'M12 21s7-6.2 7-11a7 7 0 0 0-14 0c0 4.8 7 11 7 11ZM12 12a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z',
  doc: 'M7 3h7l4 4v14H7zM14 3v5h4M10 13h5M10 17h5',
};

const serviceIconNames = ['layers', 'refresh', 'stream', 'chip'];

export function serviceIcon(index: number): string {
  return serviceIconNames[index % serviceIconNames.length];
}

export function Icon({ name, class: cls = '', size = 20 }: IconProps) {
  return (
    <svg
      class={cls}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="1.6"
      stroke-linecap="square"
      stroke-linejoin="miter"
      aria-hidden="true"
    >
      <path d={paths[name] || paths.arrowRight} />
    </svg>
  );
}

export function LogoMark() {
  return (
    <span class="logo-mark" aria-hidden="true">
      <svg width="28" height="28" viewBox="0 0 64 64">
        <rect width="64" height="64" rx="6" fill="#0B1220" />
        <path
          d="M18 14h7v15.5L39 14h8.5L33 29.2 48 50h-8.6L27.5 34.5 25 37.3V50h-7V14Z"
          fill="#F8FAFC"
        />
        <rect x="46" y="14" width="5" height="36" fill="#2563EB" />
      </svg>
    </span>
  );
}
