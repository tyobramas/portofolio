export interface StudioScreenshot {
  id: string;
  label: string;
  caption: string;
  src: string;
  orientation: 'landscape' | 'portrait';
}

export const STUDIO_INFO = {
  brandName: 'BramKoes Digital Studio',
  shortMark: 'BRAM KOES',
  subMark: 'DIGITAL STUDIO',
  tagline:
    'BramKoes Digital Studio is an independent studio crafting thoughtful, high-precision digital products and interactive experiences.',
  founder: 'Bramastyo Kusumo',
  location: 'Jakarta, Indonesia',
  supportEmail: 'bramastyodevops@gmail.com',
  logoSvg: '/studio/bramkoes-logo.svg',
  logoWebp: '/studio/bramkoes-logo.webp',
  headerWebp: '/studio/bramkoes-header.webp',
  ogImage: 'https://bramkoes.my.id/studio/bramkoes-og.jpg',
};

export const BUMANTARA_RELEASE = {
  id: 'bumantara',
  index: '01',
  name: 'Bumantara',
  subtitle: 'Sky Map & Deep Space Observatory',
  icon: '/studio/bumantara-icon.webp',
  featureGraphic: '/studio/bumantara-feature.webp',
  platforms: ['Android · Google Play', 'Web Companion (cakrapala.com)', 'Zero Ads'],
  playStoreStatus: 'Google Play · Closed Testing / Coming Soon',
  webUrl: 'https://cakrapala.com',
  privacyUrl: 'https://cakrapala.vercel.app/privacy',
  termsUrl: 'https://cakrapala.vercel.app/terms',
  description:
    'An interactive astronomy observatory and real-time sky map built for stargazers, students, and space enthusiasts. Combines low-latency sensor-fusion AR sky navigation with offline-capable orbital mechanics and 3D planetary exploration.',
  features: [
    'Real-Time AR Sky Map & Gyroscope Sensor Fusion',
    '88 IAU Constellations & Deep-Sky Catalog',
    '1,000+ Live SGP4 Satellites (ISS, Hubble, Starlink)',
    '3D Solar System & 20 Planetary Moons',
    'Offline-First Architecture & Zero Ads',
  ],
  screenshots: [
    {
      id: 'observatory',
      label: '01 · Home Observatory',
      caption: 'Live twilight telemetry, celestial rise/set windows, and observatory control hub.',
      src: '/studio/bumantara-01-observatory.webp',
      orientation: 'landscape',
    },
    {
      id: 'ar-skymap',
      label: '02 · AR Sky Map',
      caption: 'Gyroscope-stabilized celestial sphere mapping 88 IAU constellations in real time.',
      src: '/studio/bumantara-02-ar-skymap.webp',
      orientation: 'landscape',
    },
    {
      id: 'satellites',
      label: '03 · Satellite Tracker',
      caption: 'SGP4 orbital pass prediction for 1,000+ satellites including ISS and Hubble.',
      src: '/studio/bumantara-03-satellites.webp',
      orientation: 'landscape',
    },
    {
      id: 'solar-system',
      label: '04 · 3D Solar System',
      caption: 'Interactive 3D planetary mechanics showcasing orbits and 20 major moons.',
      src: '/studio/bumantara-04-solar-system.webp',
      orientation: 'landscape',
    },
  ] as StudioScreenshot[],
};

export const NOOR_RELEASE = {
  id: 'noor',
  index: '02',
  name: 'Noor',
  subtitle: 'Smart Islamic Companion · Light Your Path',
  icon: '/studio/noor-icon.webp',
  badges: ['Android · 100% Offline-First', '0 Ads · No Tracking', 'Coming Soon on Google Play'],
  webUrl: 'https://noor-app.my.id',
  privacyUrl: 'https://noor-app.my.id/privacy/',
  termsUrl: 'https://noor-app.my.id/terms/',
  description:
    "A calm, high-precision offline Muslim worship companion featuring the official LPMQ Kemenag RI Al-Qur'an Mushaf (6,236 verses), 6-phase dynamic sky prayer schedule & native Android widgets, 9 Kutubut Tis'ah Hadith books, offline Qibla compass, and the guardrailed NISA AI assistant — without accounts or ads.",
  features: [
    "Official LPMQ Kemenag RI Mushaf (114 Surahs, 6,236 verses — 100% offline, Tajwid & Landscape mode)",
    '6-Phase Dynamic Sky Prayer Dashboard & Native Android Widgets (4×2 Timeline & 2×2 Solar Arc)',
    "9 Authentic Hadith Books (Kutubut Tis'ah, Al-Bukhari to Ad-Darimi) & Ramadhan Hub",
    "Offline Magnetometer Qibla Compass, Al-Ma'tsurat & Digital Tasbih",
    'NISA AI Educational Islamic Assistant with strict topic guardrails',
  ],
  screenshots: [
    {
      id: 'home',
      label: '01 · 6-Phase Dashboard',
      caption: 'Dynamic 6-phase prayer sky atmosphere and Kemenag RI local hisab schedule.',
      src: '/studio/noor-ss-home.webp',
      orientation: 'portrait',
    },
    {
      id: 'mushaf',
      label: '02 · Mushaf LPMQ',
      caption: 'Verified 6,236-verse LPMQ Kemenag RI Mushaf with Juz dividers and bookmarks.',
      src: '/studio/noor-ss-mushaf.webp',
      orientation: 'portrait',
    },
    {
      id: 'qibla',
      label: '03 · Offline Qibla',
      caption: 'Precision magnetometer Qibla compass working smoothly offline.',
      src: '/studio/noor-ss-qibla.webp',
      orientation: 'portrait',
    },
    {
      id: 'landscape',
      label: '04 · Landscape Tadarus',
      caption: 'Wide RTL swipe Mushaf layout tailored for comfortable longer reading sessions.',
      src: '/studio/noor-ss-landscape.webp',
      orientation: 'landscape',
    },
  ] as StudioScreenshot[],
};

export const STUDIO_PRINCIPLES = [
  {
    index: '01',
    title: 'Precision Engineering',
    description:
      'Built from the ground up with real astronomical math, verified datasets, native hardware sensors, and disciplined type-safe architectures rather than thin wrappers.',
  },
  {
    index: '02',
    title: 'Offline-First & Fast',
    description:
      'Core data, maps, religious texts, and calculations reside compressed on the user device so apps open instantaneously and work reliably without connectivity.',
  },
  {
    index: '03',
    title: 'Privacy Without Ads',
    description:
      'Zero ad SDKs, zero invasive behavioral tracking, and zero mandatory logins. Tools respect attention, battery life, and personal data by default.',
  },
];
