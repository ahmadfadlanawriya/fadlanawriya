/** The icons a case study's flow diagram can use: 24px outlines, drawn by CaseStudyLayout. */
export const ICON_PATHS = {
  phone: 'M8 3h8a1.5 1.5 0 0 1 1.5 1.5v15A1.5 1.5 0 0 1 16 21H8a1.5 1.5 0 0 1-1.5-1.5v-15A1.5 1.5 0 0 1 8 3ZM10.5 18h3',
  workflow: 'M3.5 4.5h6v6h-6zM14.5 13.5h6v6h-6zM6.5 10.5v3a3 3 0 0 0 3 3h5',
  database: 'M5 6c0-1.7 3.1-3 7-3s7 1.3 7 3-3.1 3-7 3-7-1.3-7-3ZM5 6v12c0 1.7 3.1 3 7 3s7-1.3 7-3V6M5 12c0 1.7 3.1 3 7 3s7-1.3 7-3',
  chat: 'M20.5 11.5a8 8 0 0 1-11.8 7L4 20l1.5-4.7a8 8 0 1 1 15-3.8ZM9 10h6M9 13.5h4',
  headset: 'M4 14v-2a8 8 0 0 1 16 0v2M4 14h3v5H5.5A1.5 1.5 0 0 1 4 17.500ZM20 14h-3v5h1.500a1.5 1.5 0 0 0 1.5-1.5ZM17 19c0 1.500-1.5 2-4 2',
  bank: 'M3.5 9.500 12 4l8.500 5.500ZM6 9.500V17M10 9.500V17M14 9.500V17M18 9.500V17M3.500 20h17M5 17h14',
  store: 'M4 9.500 5.500 4h13L20 9.500M4 9.500a2.670 2.670 0 0 0 5.330 0 2.670 2.670 0 0 0 5.340 0 2.670 2.670 0 0 0 5.330 0M5.500 12v8h13v-8M10 20v-5h4v5',
  filter: 'M4 5h16l-6.200 7.500V19l-3.600-2v-4.500Z',
  home: 'M4 11 12 4l8 7M6 9.500V20h12V9.500M10 20v-5.500h4V20',
  sofa: 'M6 11V7.500A2.500 2.500 0 0 1 8.500 5h7A2.500 2.500 0 0 1 18 7.500V11M3.500 12.500a1.750 1.750 0 0 1 3.500 0V14h10v-1.500a1.750 1.750 0 0 1 3.500 0V18h-17ZM5.500 18v2M18.500 18v2',
  booking: 'M4.500 5.500h15V20h-15ZM4.500 10h15M8.500 3v4M15.500 3v4M9 15l2 2 4-4',
} as const;

export type FlowIcon = keyof typeof ICON_PATHS;
export const FLOW_ICONS = Object.keys(ICON_PATHS) as [FlowIcon, ...FlowIcon[]];
