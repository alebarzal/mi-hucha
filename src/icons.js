// Iconos propios de Mi Hucha: trazos de 24×24 que toman el color del texto.
export const I = {
  // categorías
  briefcase: '<rect x="3" y="7" width="18" height="13" rx="2.500"/><path d="M8.500 7V5.500a2 2 0 0 1 2-2h3a2 2 0 0 1 2 2V7M3 13h18"/>',
  flame: '<path d="M12 21c-3.900 0-6.500-2.600-6.500-6.200 0-3.300 2.300-5.400 3.700-7.300.900 1.700 1.900 2.600 2.800 2.900-.200-2.900 1.100-5.400 3-7.400.300 3.300 4.500 6 4.500 11.300C19.500 18.200 16.300 21 12 21z"/><path d="M12 21c-1.700 0-2.800-1.200-2.800-2.800 0-1.700 1.400-2.700 2.400-4.100 1.400 1.300 3.200 2.300 3.200 4.300 0 1.500-1.200 2.600-2.800 2.600z"/>',
  'plus-circle': '<circle cx="12" cy="12" r="9"/><path d="M12 8v8M8 12h8"/>',
  'arrow-in': '<circle cx="12" cy="12" r="9"/><path d="M15.500 8.500l-7 7M8.500 10v5.500H14"/>',
  cart: '<circle cx="9" cy="20" r="1.300"/><circle cx="17" cy="20" r="1.300"/><path d="M2.500 4h2.700l2.300 11.500h10.800l2.200-8.500H6.200"/>',
  utensils: '<path d="M7 3v18M4.500 3v5a2.500 2.500 0 0 0 5 0V3"/><path d="M17.500 21V3c-2.300 1.200-3.700 3.700-3.700 7.200V13h3.700"/>',
  fuel: '<path d="M4 21V5a2 2 0 0 1 2-2h7a2 2 0 0 1 2 2v16M2.500 21H16M7 8h5"/><path d="M15 10.500h2a1.500 1.500 0 0 1 1.500 1.500v4.500a1.500 1.500 0 0 0 3 0V8.500L18.500 5.500"/>',
  bag: '<path d="M5 8h14l-1.100 12a1.500 1.500 0 0 1-1.500 1.400H7.600A1.500 1.500 0 0 1 6.100 20z"/><path d="M9 10V6.500a3 3 0 0 1 6 0V10"/>',
  pill: '<path d="M10.300 4.300a4.300 4.300 0 0 1 6.100 6.100l-6 6a4.300 4.300 0 0 1-6.100-6.100z"/><path d="M7.300 7.300l6.100 6.100"/>',
  paw: '<circle cx="6.800" cy="10.500" r="1.700"/><circle cx="17.200" cy="10.500" r="1.700"/><circle cx="9.700" cy="6.300" r="1.700"/><circle cx="14.300" cy="6.300" r="1.700"/><path d="M12 12.800c-2.800 0-5 3.100-5 5.100 0 1.400 1 2.300 2.400 2.300 1.100 0 1.600-.6 2.600-.6s1.500.6 2.600.6c1.400 0 2.400-.9 2.400-2.300 0-2-2.200-5.100-5-5.100z"/>',
  gamepad: '<path d="M7.500 7h9a5 5 0 0 1 4.900 6l-.6 3a2.500 2.500 0 0 1-4.300 1.200L15 15.500H9l-1.500 1.700A2.500 2.500 0 0 1 3.200 16l-.6-3A5 5 0 0 1 7.500 7z"/><path d="M8 9.800v3.400M6.300 11.500h3.400"/><circle cx="15.500" cy="10.500" r=".6"/><circle cx="17.500" cy="12.500" r=".6"/>',
  home: '<path d="M3.500 10.500L12 3.500l8.500 7V20a1 1 0 0 1-1 1H15v-6H9v6H4.500a1 1 0 0 1-1-1z"/>',
  bus: '<rect x="4.500" y="3" width="15" height="14.500" rx="3"/><path d="M4.500 10.500h15M8 21v-3.500M16 21v-3.500"/><circle cx="8" cy="14" r=".6"/><circle cx="16" cy="14" r=".6"/>',
  send: '<path d="M21 3L10.500 13.500"/><path d="M21 3l-6.500 18-4-7.500L3 9.500z"/>',
  piggy: '<path d="M4.500 11.500a6.500 5.500 0 0 1 11.200-3.800H18L19.800 6v4l1.700 1.200v3l-2.200.6a6.300 6.300 0 0 1-2.300 2.700V20h-2.800v-1.400a8 8 0 0 1-3.400 0V20H8v-2.300a5.700 5.700 0 0 1-3.500-6.200z"/><path d="M9.500 7.800h3.500"/><circle cx="16" cy="11" r=".6"/>',
  box: '<path d="M3.500 7.500L12 3l8.500 4.500v9L12 21l-8.500-4.500z"/><path d="M3.500 7.500L12 12l8.500-4.500M12 12v9"/>',
  // objetivos
  lifebuoy: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4"/><path d="M5.600 5.600l3.600 3.600M14.800 14.800l3.600 3.600M18.400 5.600l-3.600 3.600M9.200 14.800l-3.600 3.600"/>',
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.500 2.600 3.800 5.600 3.800 9s-1.300 6.400-3.800 9c-2.500-2.600-3.800-5.600-3.800-9S9.500 5.600 12 3z"/>',
  car: '<path d="M5 16.500V12l1.800-5a1.500 1.500 0 0 1 1.400-1h7.600a1.500 1.500 0 0 1 1.400 1l1.800 5v4.500"/><rect x="3.500" y="12" width="17" height="5" rx="1.500"/><path d="M6.500 17v2.500M17.500 17v2.500"/><circle cx="7.500" cy="14.500" r=".6"/><circle cx="16.500" cy="14.500" r=".6"/>',
  laptop: '<rect x="4.500" y="5" width="15" height="10.500" rx="1.500"/><path d="M2.500 19h19"/>',
  grad: '<path d="M2.500 9L12 4.500 21.500 9 12 13.500z"/><path d="M6.500 11v5c0 1.400 2.500 3 5.500 3s5.500-1.600 5.500-3v-5M21.500 9v5"/>',
  gift: '<rect x="3.500" y="8" width="17" height="4.500" rx="1"/><path d="M5 12.500V20a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-7.500M12 8v13M12 8C10.500 4.500 6.500 4 6.500 6.500S10 8 12 8zM12 8c1.500-3.500 5.500-4 5.500-1.500S14 8 12 8z"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2.500v2M12 19.500v2M2.500 12h2M19.500 12h2M5.300 5.300l1.400 1.400M17.300 17.300l1.400 1.400M5.300 18.700l1.400-1.400M17.300 6.700l1.400-1.400"/>',
  diamond: '<path d="M6.500 4h11L21 9l-9 11L3 9z"/><path d="M3 9h18M9.500 4L8 9l4 11 4-11-1.500-5"/>',
  cat: '<path d="M5 20v-8L4 4l4.500 3.500h7L20 4l-1 8v8z"/><circle cx="9.500" cy="12.500" r=".7"/><circle cx="14.500" cy="12.500" r=".7"/><path d="M11 15.500h2"/>',
  target: '<circle cx="12" cy="12" r="8.500"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.500"/>',
  // interfaz
  doc: '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h4"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  bulb: '<path d="M9.500 18h5M10.500 21h3"/><path d="M12 3a6 6 0 0 0-3.500 10.900c.6.400 1 1.100 1 1.800V16h5v-.3c0-.7.400-1.400 1-1.800A6 6 0 0 0 12 3z"/>',
  bell: '<path d="M6 16v-5a6 6 0 0 1 12 0v5l1.500 2h-15z"/><path d="M10 20.500a2 2 0 0 0 4 0"/>',
  receipt: '<path d="M6 3h12v18l-2.500-1.500L13 21l-2.500-1.500L8 21l-2-1.500z"/><path d="M9 8h6M9 12h6M9 16h3"/>',
  suitcase: '<rect x="4" y="7" width="16" height="13" rx="2.500"/><path d="M9 7V4.500h6V7M9 11v5M15 11v5"/>',
  list: '<path d="M8.500 6h12M8.500 12h12M8.500 18h12"/><circle cx="4.500" cy="6" r=".7"/><circle cx="4.500" cy="12" r=".7"/><circle cx="4.500" cy="18" r=".7"/>',
  check: '<path d="M5 12.500l4.500 4.500L19 7.500"/>',
  news: '<rect x="4" y="4" width="16" height="16" rx="2.500"/><path d="M8 9h8M8 13h8M8 17h5"/>',
  lock: '<rect x="5" y="10.500" width="14" height="10" rx="2.500"/><path d="M8.500 10.500V7.500a3.500 3.500 0 0 1 7 0v3"/>',
  undo: '<path d="M9 14L4 9l5-5"/><path d="M4 9h10.500a5.500 5.500 0 0 1 0 11H11"/>',
  edit: '<path d="M4 20h4L19 9a2.800 2.800 0 0 0-4-4L4 16z"/><path d="M13.500 6.500l4 4"/>',
  bolt: '<path d="M13 3L5 13.500h6L10 21l8-10.500h-6z"/>',
  eye: '<path d="M2 12s3.600-7 10-7 10 7 10 7-3.600 7-10 7-10-7-10-7z"/><circle cx="12" cy="12" r="3"/>',
  theme: '<circle cx="12" cy="12" r="8.500"/><path d="M12 3.500v17a8.500 8.500 0 0 0 0-17z" fill="currentColor"/>',
  search: '<circle cx="11" cy="11" r="6.500"/><path d="M20 20l-4.200-4.200"/>',
  save: '<path d="M5 4h11l3 3v12a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1z"/><path d="M8 4v5h7V4M8 20v-6h8v6"/>',
  tag: '<path d="M3.500 12.500V4.500a1 1 0 0 1 1-1h8l8 8-9 9z"/><circle cx="8.500" cy="8.500" r="1.500"/>',
  calendar: '<rect x="4" y="5" width="16" height="15" rx="2.500"/><path d="M4 10h16M8.500 3v4M15.500 3v4"/>',
  download: '<path d="M12 4v11M7.500 10.500L12 15l4.500-4.500"/><path d="M4 15v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3"/>',
  pin: '<path d="M12 21s-6.500-5.600-6.500-11a6.500 6.500 0 0 1 13 0c0 5.400-6.500 11-6.500 11z"/><circle cx="12" cy="10" r="2.300"/>',
  card: '<rect x="3" y="5.500" width="18" height="13" rx="2.500"/><path d="M3 10h18M7 15h4"/>',
  chart: '<path d="M12 3a9 9 0 1 0 9 9h-9z"/><path d="M15 3.500A9 9 0 0 1 20.500 9H15z"/>',
  layout: '<rect x="4" y="4" width="7" height="7" rx="1.800"/><rect x="13" y="4" width="7" height="7" rx="1.800"/><rect x="4" y="13" width="7" height="7" rx="1.800"/><rect x="13" y="13" width="7" height="7" rx="1.800"/>',
  more: '<circle cx="5.500" cy="12" r="1.600"/><circle cx="12" cy="12" r="1.600"/><circle cx="18.500" cy="12" r="1.600"/>',
};

export const icon = (name, cls = '') => `<svg class="i${cls ? ' ' + cls : ''}" viewBox="0 0 24 24" aria-hidden="true">${I[name] || I.box}</svg>`;

// Iconos que se pueden elegir para un objetivo, y los emojis que usaban las versiones anteriores.
export const GOAL_ICONS = ['lifebuoy', 'globe', 'home', 'car', 'laptop', 'grad', 'gift', 'sun', 'diamond', 'piggy', 'cat', 'paw'];
const LEGACY = { '🛟': 'lifebuoy', '✈️': 'globe', '🏠': 'home', '🚗': 'car', '💻': 'laptop', '🎓': 'grad', '🎁': 'gift', '🏖️': 'sun', '💍': 'diamond', '🐷': 'piggy', '🐱': 'cat' };
export const goalIcon = (g) => g.icon || LEGACY[g.emoji] || 'target';
