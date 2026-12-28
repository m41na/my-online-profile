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
      <svg width="34" height="34" viewBox="0 0 64 64">
        <rect width="64" height="64" rx="9" fill="#0B1220" />
        <rect x="24" y="7.5" width="3.2" height="5" rx="1" fill="#60A5FA" />
        <rect x="30.4" y="5.5" width="3.2" height="7" rx="1" fill="#2563EB" />
        <rect x="36.8" y="8.5" width="3.2" height="4" rx="1" fill="#60A5FA" />
        <g transform="rotate(-8 32 30)">
          <rect x="18" y="18" width="28" height="26" rx="2.5" fill="#F8FAFC" />
          <path d="M18 20.5 Q18 18 20.5 18 H43.5 Q46 18 46 20.5 V25 H18 Z" fill="#2563EB" />
          <rect x="30" y="18" width="4" height="10.5" fill="#60A5FA" />
          <g fill="#0B1220" transform="translate(23.582,39.200) scale(0.006104,-0.006104)"><path d="M116.0 0V1490H469.0V1124L463.0 764Q464.0 767 466.0 770Q508.0 843 560.5 917.0Q613.0 991 686.0 1083L1018.0 1490H1442.0L902.0 846L1463.0 0H1048.0L659.0 615L469.0 400V0Z"/><path d="M1578.848 0V1490H2196.848Q2362.848 1490 2475.848 1442.0Q2588.848 1394 2645.348 1309.5Q2701.848 1225 2701.848 1112Q2701.848 1027 2666.348 960.5Q2630.848 894 2568.348 850.5Q2505.848 807 2424.848 790V774Q2513.848 771 2590.348 726.5Q2666.848 682 2713.348 603.0Q2759.848 524 2759.848 416Q2759.848 296 2699.348 202.0Q2638.848 108 2523.848 54.0Q2408.848 0 2242.848 0ZM1931.848 285H2159.848Q2278.848 285 2335.348 330.5Q2391.848 376 2391.848 456Q2391.848 514 2364.848 557.0Q2337.848 600 2287.348 623.5Q2236.848 647 2166.848 647H1931.848ZM1931.848 876H2136.848Q2195.848 876 2242.348 896.0Q2288.848 916 2315.348 953.5Q2341.848 991 2341.848 1045Q2341.848 1120 2287.848 1164.0Q2233.848 1208 2142.848 1208H1931.848Z"/></g>
        </g>
        <rect x="11" y="51" width="42" height="4.5" rx="1.2" fill="#2563EB" />
        <rect x="17" y="58" width="30" height="1.6" rx="0.8" fill="#475569" />
      </svg>
    </span>
  );
}
