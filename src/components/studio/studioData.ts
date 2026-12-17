export interface StudioScreenshot {
  id: string;
  index: string;
  eyebrow: string;
  title: string;
  label: string;
  caption: string;
  description: string;
  bullets: string[];
  alt: string;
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

export const STUDIO_METRICS = [
  { value: '02', label: 'Flagship Releases', sub: 'Bumantara & Noor' },
  { value: '100%', label: 'Offline-First', sub: 'Zero mandatory network dependency' },
  { value: '0', label: 'Ads & Tracking', sub: 'Respectful by default' },
];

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
      index: '01',
      eyebrow: 'Observatory Command Hub',
      label: '01 · Home Observatory',
      title: 'Live Celestial & Twilight Telemetry',
      caption: 'Live twilight telemetry, celestial rise/set windows, and observatory control hub.',
      description:
        'Real-time astronomical twilight windows, moon phase metrics, and observer coordinates unified into a quiet dark-adapted command view.',
      bullets: [
        'Astronomical, nautical & civil twilight intervals',
        'Local rise/set windows without mandatory GPS lock',
        'Dark-adapted contrast preserving night vision',
      ],
      alt: 'Bumantara Home Observatory interface with twilight telemetry and observation windows',
      src: '/studio/bumantara-01-observatory.webp',
      orientation: 'landscape',
    },
    {
      id: 'ar-skymap',
      index: '02',
      eyebrow: 'Sensor-Fusion Sky Navigation',
      label: '02 · AR Sky Map',
      title: '88 IAU Constellations in Live AR',
      caption: 'Gyroscope-stabilized celestial sphere mapping 88 IAU constellations in real time.',
      description:
        'Hold the device toward any patch of night sky to identify stars, constellations, and deep-sky targets through damped sensor fusion.',
      bullets: [
        'Complete 88 IAU constellation boundary vectors',
        'Low-latency gyroscope + accelerometer stabilization',
        'Offline star catalog cached on device',
      ],
      alt: 'Bumantara AR Sky Map rendering real-time constellations via device gyroscope',
      src: '/studio/bumantara-02-ar-skymap.webp',
      orientation: 'landscape',
    },
    {
      id: 'satellites',
      index: '03',
      eyebrow: 'Orbital Mechanics · SGP4',
      label: '03 · Satellite Tracker',
      title: '1,000+ Live Overhead Satellites',
      caption: 'SGP4 orbital pass prediction for 1,000+ satellites including ISS and Hubble.',
      description:
        'On-device SGP4 orbital propagation computes pass azimuth, elevation, and ground tracks for the ISS, Hubble, and Starlink trains.',
      bullets: [
        'SGP4 orbital math computed locally on Android',
        'Pass visibility windows with azimuth & elevation',
        'Cached TLE ephemeris for offline field trips',
      ],
      alt: 'Bumantara Satellite Tracker showing SGP4 orbital passes and ground tracks',
      src: '/studio/bumantara-03-satellites.webp',
      orientation: 'landscape',
    },
    {
      id: 'solar-system',
      index: '04',
      eyebrow: 'Planetary Simulation',
      label: '04 · 3D Solar System',
      title: '3D Solar System & 20 Moons',
      caption: 'Interactive 3D planetary mechanics showcasing orbits and 20 major moons.',
      description:
        'Inspect helical orbital inclinations, planetary proportions, and 20 major natural satellites inside a fluid 60fps interactive WebGL/3D model.',
      bullets: [
        'Heliocentric & planet-focused orbital views',
        '20 major moons with orbital telemetry data',
        'Companions seamlessly with cakrapala.com',
      ],
      alt: 'Bumantara 3D Solar System interactive simulation with orbital paths and moons',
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
      index: '01',
      eyebrow: 'Prayer Time & Sky Engine',
      label: '01 · 6-Phase Dashboard',
      title: '6-Phase Dynamic Sky & Adzan Schedule',
      caption: 'Dynamic 6-phase prayer sky atmosphere and Kemenag RI local hisab schedule.',
      description:
        'Official Kemenag RI astronomical calculation running locally on the device, paired with native 4×2 timeline and 2×2 solar-arc Android widgets.',
      bullets: [
        'Local hisab computation — works cleanly airplane-offline',
        'Native Imsak, Sahur & background murottal alarm hooks',
        '6 atmospheric phases from Fajr through Tahajud',
      ],
      alt: 'Noor 6-phase sky worship dashboard showing local Kemenag RI prayer schedule',
      src: '/studio/noor-ss-home.webp',
      orientation: 'portrait',
    },
    {
      id: 'mushaf',
      index: '02',
      eyebrow: 'LPMQ Kemenag RI',
      label: '02 · Mushaf LPMQ',
      title: '6,236-Verse Offline Mushaf & Khatam Sync',
      caption: 'Verified 6,236-verse LPMQ Kemenag RI Mushaf with Juz dividers and bookmarks.',
      description:
        'Compressed on-device Mushaf LPMQ Kemenag RI typography offering per-verse and full-page Mushaf views, Tajwid color hints, and daily khatam pacing.',
      bullets: [
        '114 Surahs & 6,236 verses stored locally',
        'Per-verse view & Juz-divided classic Mushaf pages',
        'Flexible khatam targets & last-read synchronization',
      ],
      alt: 'Noor Mushaf LPMQ Kemenag RI offline Al-Quran reader with verse highlights',
      src: '/studio/noor-ss-mushaf.webp',
      orientation: 'portrait',
    },
    {
      id: 'qibla',
      index: '03',
      eyebrow: 'Sensors, Hadith & Dzikir',
      label: '03 · Offline Qibla',
      title: 'Magnetometer Qibla & 9 Kutubut Tis\'ah Books',
      caption: 'Precision magnetometer Qibla compass working smoothly offline.',
      description:
        'Great-circle bearing computation using raw magnetometer sensors, alongside Al-Ma\'tsurat, Yasin, digital Tasbih, and 9 authentic Kutubut Tis\'ah books.',
      bullets: [
        'Great-circle Kaaba azimuth via hardware magnetometer',
        '9 authentic Hadith volumes searchable offline',
        'Distraction-free Tasbih counter & daily adhkar',
      ],
      alt: 'Noor offline Qibla compass and sensor alignment screen',
      src: '/studio/noor-ss-qibla.webp',
      orientation: 'portrait',
    },
    {
      id: 'landscape',
      index: '04',
      eyebrow: 'Wide Tadarus & NISA AI',
      label: '04 · Landscape Tadarus',
      title: 'Wide RTL Tadarus & Guardrailed NISA AI',
      caption: 'Wide RTL swipe Mushaf layout tailored for comfortable longer reading sessions.',
      description:
        'Rotate to landscape for a natural dual-spread RTL Mushaf tadarus view, complemented by the source-cited NISA AI assistant when internet is available.',
      bullets: [
        'Fluid Portrait-to-Landscape Mushaf layout transition',
        'Zero popups, zero tracking SDKs, zero ad networks',
        'NISA AI answers with strict scholarly & safety guardrails',
      ],
      alt: 'Noor landscape RTL Al-Quran tadarus reading mode',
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
