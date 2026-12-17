import type { Project, Milestone, Skill, SystemConfig, Certificate, Article } from '../types';
import { getYearsOfExperienceString } from '../utils/experience';

// ─── System Config ───────────────────────────────────────────────────────────

const expYears = getYearsOfExperienceString();

export const defaultConfig: SystemConfig = {
  ownerName: 'Bramastyo Kusumo',
  ownerTitle: 'We Build Solutions',
  ownerSubtitle: `Senior Software Engineer · Web (Frontend & Backend) · Mobile · AI · ${expYears} Years in Production`,

  ownerEmail: 'bramastyodevops@gmail.com',
  ownerGithub: '',
  ownerLinkedIn: 'https://linkedin.com/in/bramastyokusumo',
  ownerLocation: 'Jakarta, Indonesia',
  ownerAvatar: '/images/profile-hud.webp',
  ownerBio:
    "Since 2013, I've been dedicated to engineering software that solves real business problems — building scalable web applications across modern Frontend & robust Backend architectures, crafting high-performance mobile apps for distributed remote teams, and deploying enterprise AI systems across 50+ successful production projects.",
  heroTagline:
    `${expYears} years building web applications (Frontend & Backend), cross-platform mobile apps & AI systems for remote teams and high-impact projects.`,
  availableForWork: true,
  updatedAt: new Date().toISOString(),
};

// ─── Projects ────────────────────────────────────────────────────────────────

export const defaultProjects: Project[] = [
  {
    id: 'proj-dbram',
    title: 'DBram — AI-Integrated Database Studio & Secure MCP Hub',
    description:
      'Next-generation database management studio equipped with Model Context Protocol (MCP) server & client integration, visual topology graph, and a 5-layer zero-trust security shield.',
    longDescription:
      'High-performance database studio engineered to seamlessly bridge multi-engine database environments with autonomous AI coding assistants. Built on a native Rust high-throughput data engine and a modern React/TypeScript interface, DBram operates as both a standalone database client and a secure Model Context Protocol (MCP) hub. Features a real-time Visual Topology Graph illustrating active connections and tool pipelines, visual schema inspection, and a strict 5-layer defense-in-depth shield: AST SQL parser preventing destructive queries, dynamic PII/credential masking, query execution watchdog with auto-row limits, audit trail logging, and remote production database locks.',
    category: 'saas',
    status: 'live',
    techStack: [
      'Rust',
      'TypeScript',
      'React',
      'Node.js',
      'Model Context Protocol (MCP)',
      'Tailwind CSS',
      'SQL AST Parser',
      'Multi-Engine DB',
    ],
    tech: [
      'Rust',
      'TypeScript',
      'React',
      'Node.js',
      'Model Context Protocol (MCP)',
      'Tailwind CSS',
      'SQL AST Parser',
      'Multi-Engine DB',
    ],
    year: 2025,
    image: '/images/dbram_studio.webp',
    images: [
      '/images/dbram_studio.webp',
      '/images/dbram_home.webp',
      '/images/dbram_security.webp',
    ],
    imageCaptions: [
      'Model Context Protocol (MCP) Hub — Visual Live Topology Graph & AI Integrations',
      'DBram Database Studio — Query Editor & AI Assistant (SQL Optimization, Schema & Explain)',
      '5-Layer Security Shield — Remote DB Protection, PII Masking & AST Guard',
    ],
    impact:
      'Empowers AI coding agents to autonomously inspect real database schemas and validate data structures with zero credential leakage and zero destructive query risk.',
    metrics: [
      { label: 'Architecture', value: 'Rust Engine + MCP Hub' },
      { label: 'Security Shield', value: '5-Layer Zero-Trust' },
      { label: 'Compatibility', value: 'Multi-Engine SQL & NoSQL' },
    ],
    links: {},
    featured: true,
    color: '#00F0FF',
  },
  {
    id: 'proj-001',
    title: 'Noor Smart Islamic Apps',
    description:
      'Smart Islamic companion across Android, iOS & web (noor-app.my.id): Al-Quran audio, AR Qibla compass, offline prayer schedules, Zakat & Inheritance calculator, and Islamic AI assistant.',
    longDescription:
      'Smart Islamic companion available across mobile and web (noor-app.my.id) featuring 20+ integrated worship modules: high-resolution Al-Quran mushaf and audio recitation, AR Qibla compass, offline prayer time & adzan engine, Dhikr & Tasbih counter, Hijri calendar, Hadith database, and interactive RAG-powered Islamic AI assistant.',
    category: 'mobile',
    status: 'live',
    techStack: ['Flutter', 'Dart', 'GetX', 'FastAPI', 'Vector DB', 'Laravel API'],
    tech: ['Flutter', 'Dart', 'GetX', 'FastAPI', 'Vector DB', 'Laravel API'],
    year: 2026,
    yearLabel: '2024 — 2026',
    image: '/images/noor_islamic.webp',
    impact: 'Live across mobile and web (noor-app.my.id) with 20+ integrated worship modules and sub-second AI retrieval.',
    metrics: [
      { label: 'Modules', value: '20+ Features' },
      { label: 'AI Engine', value: 'Islamic RAG' },
      { label: 'Platform', value: 'Android, iOS & Web' },
    ],
    architectureHighlights: [
      {
        title: 'Offline-First Worship Engine',
        detail: 'Deterministic prayer-time astronomical calculations, Qibla sensor fusion, and local Quran/Hadith caching without network dependency.',
      },
      {
        title: 'Domain-Grounded Islamic RAG',
        detail: 'FastAPI vector retrieval pipeline indexed over verified Quran tafsir and Hadith corpora with sub-second response latency.',
      },
      {
        title: 'Cross-Platform Parity',
        detail: 'Modular Flutter architecture paired with Laravel API services and the live companion web portal at noor-app.my.id.',
      },
    ],
    links: { live: 'https://noor-app.my.id' },
    featured: true,
    color: '#9C7B45',
  },
  {
    id: 'proj-002',
    title: 'Lunad — LinkedIn AI Agent & Intelligence Platform',
    description: 'LLM-powered SaaS platform with autonomous agents, metric analysis, and automated B2B outreach pipeline.',
    longDescription:
      'Next.js + Prisma SaaS platform powering AI Agents for sales and recruitment workflows. Manages prospect pipelines end-to-end from initial contact to conversion.',
    category: 'api',
    status: 'case-study',
    techStack: ['Next.js', 'TypeScript', 'Prisma', 'MySQL', 'LangChain', 'LinkedIn API'],
    tech: ['Next.js', 'TypeScript', 'Prisma', 'MySQL', 'LangChain', 'LinkedIn API'],
    year: 2024,
    image: '/images/lunad_ai.webp',
    impact: 'Automated CRM pipeline processing 10k+ prospects with 3.2x conversion rate improvement.',
    metrics: [
      { label: 'Automation', value: 'LinkedIn Pipeline' },
      { label: 'Agents', value: 'Sales & Recruitment' },
      { label: 'Flow', value: 'Lead → Convert' },
    ],
    links: {},
    featured: true,
    color: '#9C7B45',
  },
  {
    id: 'proj-016',
    title: 'CoreERP — Modular Enterprise Resource Planning Suite',
    description:
      'Enterprise modular ERP unifying multi-entity finance & accounting, double-entry general ledger, multi-warehouse inventory, procurement approval workflows, and integrated HR & payroll.',
    longDescription:
      'Comprehensive modular Enterprise Resource Planning (ERP) platform architected for mid-to-large business operations. Unifies five core operational pillars into a single synchronized data environment: (1) Finance & Accounting — double-entry bookkeeping, automated general ledger, AR/AP tracking, bank reconciliation, tax calculations (PPN/PPh), and real-time P&L / balance sheet generation; (2) Warehouse & Inventory — multi-location stock tracking, FIFO / weighted moving average valuation, bin location mapping, automated reorder triggers, and physical stock opname reconciliation; (3) Purchasing & Procurement — purchase requisition (PR) to purchase order (PO) lifecycles, vendor evaluations, and automated 3-way matching (PO, Goods Receipt / Surat Jalan, and Vendor Invoice); (4) HR & Payroll — centralized employee master records, attendance & biometric sync, automated salary calculation with statutory tax deductions (PPh 21 & BPJS), and encrypted payslips; and (5) Sales & Distribution — sales orders, quotations, customer receivables, and automated delivery note issuance. Built with granular Role-Based Access Control (RBAC), multi-tier approval matrix, and immutable audit logging for regulatory compliance.',
    category: 'saas',
    status: 'private',
    techStack: ['Laravel 11', 'PHP 8.3', 'PostgreSQL', 'React', 'TypeScript', 'Tailwind CSS', 'Redis', 'Docker'],
    tech: ['Laravel 11', 'PHP 8.3', 'PostgreSQL', 'React', 'TypeScript', 'Tailwind CSS', 'Redis', 'Docker'],
    year: 2024,
    image: '/images/core_erp.webp',
    impact: 'Unified multi-department operations, accelerated monthly financial closing by 65%, and achieved 99.6% inventory ledger accuracy.',
    metrics: [
      { label: 'Core Modules', value: 'Finance · Gudang · HR · Purchasing' },
      { label: 'Closing Cycle', value: '65% Faster Month-End' },
      { label: 'Ledger Accuracy', value: '99.6% Reconciliation' },
    ],
    links: {},
    featured: true,
    color: '#E5A93C',
  },
  {
    id: 'proj-003',
    title: 'HRMS + Face Recognition Attendance',
    description: 'Enterprise HR management system with biometric face recognition attendance, instant payroll calculation, and shift scheduling.',
    longDescription:
      'Integrated Laravel and Flutter solution with on-device face recognition for field employee attendance, automated payslip generation, and work compliance reporting.',
    category: 'saas',
    status: 'private',
    techStack: ['Flutter', 'Dart', 'Laravel', 'PHP', 'TensorFlow Lite', 'MySQL'],
    tech: ['Flutter', 'Dart', 'Laravel', 'PHP', 'TensorFlow Lite', 'MySQL'],
    year: 2024,
    image: '/images/hrms_biometric.webp',
    impact: 'Automated payroll and biometric attendance for 1,200+ employees — reduced processing from 3 days to 4 hours.',
    metrics: [
      { label: 'Attendance', value: 'Face Recognition' },
      { label: 'Modules', value: 'Payroll · Leave · Shifts' },
      { label: 'Platform', value: 'Mobile + Web' },
    ],
    links: {},
    featured: true,
    color: '#9C7B45',
  },
  {
    id: 'proj-004',
    title: 'Prime Stock',
    description: 'Multi-warehouse inventory management platform for mid-size retail chains with real-time audit capabilities.',
    longDescription:
      'Warehouse and inventory system (prime_stock) handling multi-location stock tracking, automated ordering workflows, and fast-response analytics dashboard.',
    category: 'saas',
    status: 'case-study',
    techStack: ['Laravel', 'React', 'MySQL', 'Redis', 'Docker'],
    tech: ['Laravel', 'React', 'MySQL', 'Redis', 'Docker'],
    year: 2024,
    image: '/images/primestock.webp',
    impact: 'Processing 50k+ daily inventory transactions across multiple warehouses with <80ms response time.',
    link: 'https://primestock.id',
    metrics: [
      { label: 'Transactions', value: '50k+ / Day' },
      { label: 'Uptime', value: '99.98%' },
      { label: 'Response', value: '<80ms' },
    ],
    links: { live: 'https://primestock.id' },
    featured: false,
    color: '#9C7B45',
  },
  {
    id: 'proj-005',
    title: 'Masjid Management System',
    description: 'Multi-tenant SaaS platform for mosque management: study schedules, digital media, and public information display boards.',
    longDescription:
      'Centralized mosque management platform built with Laravel and Flutter Display Board for broadcasting prayer schedules, study agendas, and financial transparency reports.',
    category: 'saas',
    status: 'completed',
    techStack: ['Laravel', 'Flutter', 'Dart', 'MySQL', 'Livewire'],
    tech: ['Laravel', 'Flutter', 'Dart', 'MySQL', 'Livewire'],
    year: 2024,
    image: '/images/masjid_system.webp',
    impact: 'Distributed multi-tenant system connecting dozens of digital displays under centralized management.',
    metrics: [
      { label: 'Architecture', value: 'Multi-Tenant' },
      { label: 'Display', value: 'Flutter TV Board' },
      { label: 'Features', value: 'Schedule · Media · Finance' },
    ],
    links: {},
    featured: false,
    color: '#9C7B45',
  },
  {
    id: 'proj-006',
    title: 'MBtech e-Catalog & Merchant App',
    description: 'Flutter automotive e-catalog app with nearest dealer finder, product inspiration gallery, and business partner portal.',
    longDescription:
      'Official MBtech mobile app for exploring synthetic leather product variants, locating authorized stores and workshops via maps, and a separate merchant portal.',
    category: 'mobile',
    status: 'case-study',
    techStack: ['Flutter', 'Dart', 'Laravel API', 'GetX', 'Google Maps'],
    tech: ['Flutter', 'Dart', 'Laravel API', 'GetX', 'Google Maps'],
    year: 2023,
    image: '/images/mbtech_catalog.webp',
    impact: 'Connecting hundreds of dealers and thousands of material catalogs instantly with offline-first caching.',
    metrics: [
      { label: 'Brand', value: 'MBtech' },
      { label: 'Features', value: 'Catalog · Locator · Chat' },
      { label: 'Platform', value: 'Android / iOS' },
    ],
    links: {},
    featured: false,
    color: '#9C7B45',
  },
  {
    id: 'proj-007',
    title: 'Kerja Nasional Sales & HR Portal',
    description: 'Field sales force productivity monitoring portal, automated tiered commission calculation, and attendance management.',
    longDescription:
      'Integrated workforce operations portal for Kerja Nasional, featuring sales leaderboards, commission claim approval system, and internal service ticket module.',
    category: 'saas',
    status: 'private',
    techStack: ['Laravel', 'Flutter', 'React', 'TypeScript', 'MySQL'],
    tech: ['Laravel', 'Flutter', 'React', 'TypeScript', 'MySQL'],
    year: 2023,
    image: '/images/kerjanasional_portal.webp',
    impact: 'Centralized commission tracking and real-time performance monitoring for 500+ field agents.',
    link: 'https://sales.kerjanasional.id',
    metrics: [
      { label: 'Fleet', value: '500+ Agents' },
      { label: 'Modules', value: 'Sales · HR · Tickets' },
      { label: 'Platform', value: 'Web + Mobile' },
    ],
    links: { live: 'https://sales.kerjanasional.id' },
    featured: false,
    color: '#9C7B45',
  },
  {
    id: 'proj-008',
    title: 'Reflexo POS — AI Reflexology Outlet System',
    description: 'POS and wellness clinic operations system with WhatsApp reservation bot and health contraindication screening.',
    longDescription:
      'Integrated clinic POS platform built with Laravel for therapy room allocation, therapist scheduling, and patient medical record screening before treatment.',
    category: 'saas',
    status: 'completed',
    techStack: ['Laravel', 'Filament', 'PHP', 'WhatsApp API', 'MySQL', 'LangChain'],
    tech: ['Laravel', 'Filament', 'PHP', 'WhatsApp API', 'MySQL', 'LangChain'],
    year: 2024,
    image: '/images/reflexo_pos.webp',
    impact: 'WhatsApp reservation automation and contraindication screening reduced patient wait time by 40%.',
    metrics: [
      { label: 'Screening', value: 'Medical History Check' },
      { label: 'Reservation Bot', value: 'WhatsApp API' },
      { label: 'Modules', value: 'POS · Commission · CRM' },
    ],
    links: {},
    featured: true,
    color: '#9C7B45',
  },
  {
    id: 'proj-009',
    title: 'Diamond Miner — N-Queen Puzzle Game',
    description: 'Strategic piece-placement logic game based on the N-Queens constraint-solving algorithm with dynamic backtracking solver.',
    longDescription:
      'A constraint satisfaction algorithm exploration in Flutter mobile game format. Features visualization of non-attacking queens placement on dynamic boards.',
    category: 'mobile',
    status: 'completed',
    techStack: ['Flutter', 'Dart', 'Backtracking Algorithm', 'GetX'],
    tech: ['Flutter', 'Dart', 'Backtracking Algorithm', 'GetX'],
    year: 2023,
    image: '/images/diamond_miner.webp',
    impact: 'Precise backtracking algorithm implementation with 60fps animation on mobile screens.',
    metrics: [
      { label: 'Algorithm', value: 'N-Queens / Backtrack' },
      { label: 'Board Size', value: '4×4 → 12×12' },
      { label: 'Platform', value: 'Android / iOS' },
    ],
    links: {},
    featured: false,
    color: '#9C7B45',
  },
  {
    id: 'proj-010',
    title: 'OmniPipe — High-Throughput Scraping & Data Pipeline',
    description: 'High-throughput data extraction pipeline architecture for e-commerce inventory, business geolocation, and trend analysis.',
    longDescription:
      'Multi-threaded data extraction pipeline with proxy rotation, headless browser clusters, and structured data queue management for processing millions of records monthly.',
    category: 'api',
    status: 'case-study',
    techStack: ['Python', 'Puppeteer', 'Scrapy', 'Redis', 'ClickHouse', 'Docker'],
    tech: ['Python', 'Puppeteer', 'Scrapy', 'Redis', 'ClickHouse', 'Docker'],
    year: 2024,
    image: '/images/omnipipe_scraper.webp',
    impact: 'Extracting 5M+ marketplace and geolocation data points monthly with 99.2% success rate.',
    metrics: [
      { label: 'Throughput', value: '5M+ / Month' },
      { label: 'Success Rate', value: '99.2%' },
      { label: 'Architecture', value: 'Distributed Cluster' },
    ],
    links: {},
    featured: true,
    color: '#9C7B45',
  },
  {
    id: 'proj-011',
    title: 'PortalRekrut — AI Screening, Psikotest & Autonomous Interview',
    description: 'End-to-end intelligent HR system: multi-language AI resume screening, real-time adaptive psychometric testing, and automated AI video interview with competency analysis.',
    longDescription:
      'Next-generation AI-powered recruitment platform PortalRekrut that automates the entire hiring pipeline: (1) AI Resume Screening with semantic match scoring, (2) Adaptive AI Psychometric Testing with real-time Big Five & DISC profiling, and (3) Interactive AI Autonomous Interviewer powered by WebRTC and LLM speech-to-text that asks contextual questions, evaluates response fit, and generates instant candidate reports.',
    category: 'saas',
    status: 'wip',
    techStack: ['Next.js 14', 'TypeScript', 'FastAPI', 'OpenAI LLM', 'LangChain', 'WebRTC', 'PostgreSQL', 'Tailwind CSS'],
    tech: ['Next.js 14', 'TypeScript', 'FastAPI', 'OpenAI LLM', 'LangChain', 'WebRTC', 'PostgreSQL', 'Tailwind CSS'],
    year: 2024,
    image: '/images/portalrekrut.webp',
    impact: 'Reduced recruitment cycle by 75% and processes 5,000+ candidates per month with 99.4% evaluation consistency.',
    metrics: [
      { label: 'Features', value: 'Screening · Psychotest · Interview' },
      { label: 'AI Core', value: 'Multi-Agent LLM' },
      { label: 'Automation', value: '75% HR Cycle' },
    ],
    links: {},
    featured: true,
    color: '#E5A93C',
  },
  {
    id: 'proj-012',
    title: 'Cakrapala & Bumantara — 3D Space Observatory & AR Sky Map',
    description: '3D Three.js web observatory (cakrapala.com) & Bumantara Android app: interactive solar system with 20 moons, live SGP4 satellite tracker, AR sky map across 88 IAU constellations, and NASA NEO radar.',
    longDescription:
      'Built across web (cakrapala.com) and native Android (Bumantara — Sky Map & Deep Space Observatory), combining a 60fps Three.js/WebGL solar system simulation with 20 planetary moons, real-time TLE/SGP4 propagation tracking 1,000+ satellites (ISS, Hubble, Starlink), gyroscope-driven AR sky map across all 88 IAU constellations, offline-first star catalog, and NASA CNEOS Near-Earth Object radar.',
    category: 'web',
    status: 'live',
    techStack: ['Three.js', 'WebGL 3D', 'React 18', 'TypeScript', 'NASA API', 'Celestrak TLE', 'Android / Flutter', 'Canvas API'],
    tech: ['Three.js', 'WebGL 3D', 'React 18', 'TypeScript', 'NASA API', 'Celestrak TLE', 'Android / Flutter', 'Canvas API'],
    year: 2026,
    yearLabel: '2024 — 2026',
    image: '/images/cakrapala_space.webp',
    impact: 'Live web observatory at cakrapala.com alongside Android release Bumantara tracking 1,000+ SGP4 satellites and 88 IAU constellations.',
    metrics: [
      { label: 'Web & Mobile', value: 'cakrapala.com + Bumantara' },
      { label: 'Orbital Tracker', value: '1,000+ SGP4 Sats' },
      { label: 'Celestial Map', value: '88 IAU Constellations' },
    ],
    architectureHighlights: [
      {
        title: 'Astronomical Projection & SGP4 Propagation',
        detail: 'Real-time TLE orbital propagation and ecliptic/equatorial coordinate transforms synced across the web observatory and Bumantara Android app.',
      },
      {
        title: '60fps WebGL & AR Gyroscope Pipeline',
        detail: 'Instanced starfields, 3D solar system with 20 planetary moons, and low-latency sensor fusion for live celestial sky alignment.',
      },
      {
        title: 'Offline-First Catalog & Telemetry Cache',
        detail: 'Local ephemeris and constellation datasets for field stargazing without network connectivity, paired with NASA CNEOS asteroid feeds.',
      },
    ],
    links: { live: 'https://cakrapala.com' },
    featured: true,
    color: '#E5A93C',
  },
  {
    id: 'proj-013',
    title: 'ApexWMS — Enterprise Multi-Warehouse & Inventory System',
    description: 'Enterprise-scale smart warehouse management system: 3D/2D rack layout, fast barcode & RFID scanning, automated inbound/outbound workflows, and real-time inventory audit.',
    longDescription:
      'Comprehensive Warehouse Management System (WMS) for retail distribution and multi-location supply chains. Features: (1) Digital Bin & Rack Location Mapping for picking route optimization, (2) Barcode & RFID scanner integration with sub-second response, (3) Automated Inbound/Outbound Dispatch with multi-level PO/DO validation, and (4) Real-Time Inventory Health Dashboard with predictive reorder points and continuous stock audit.',
    category: 'saas',
    status: 'case-study',
    techStack: ['Laravel 11', 'Node.js', 'React', 'TypeScript', 'PostgreSQL', 'Redis Queue', 'Barcode/RFID', 'Docker'],
    tech: ['Laravel 11', 'Node.js', 'React', 'TypeScript', 'PostgreSQL', 'Redis Queue', 'Barcode/RFID', 'Docker'],
    year: 2024,
    image: '/images/warehouse_management.webp',
    impact: 'Picking workflow efficiency improved by 48% and multi-warehouse inventory accuracy reached 99.98%.',
    metrics: [
      { label: 'Capacity', value: 'Multi-Warehouse' },
      { label: 'Hardware', value: 'Barcode & RFID' },
      { label: 'Accuracy', value: '99.98% Inventory' },
    ],
    links: {},
    featured: true,
    color: '#E5A93C',
  },
  {
    id: 'proj-014',
    title: 'FaceGuard — Flutter Biometric Presence, Anti-Spoofing & Geofence Radius',
    description: 'Flutter mobile presence app: real-time face recognition, precision GPS geofencing radius validation, and 3D depth & blink anti-spoofing live camera detection.',
    longDescription:
      'Enterprise mobile biometric presence solution built with Flutter and TensorFlow Lite / MediaPipe. Features: (1) Live Camera Face Recognition with <250ms facial landmark extraction, (2) Face Anti-Spoofing Liveness Detection (3D depth, micro-movements, and blink verification) to prevent photo and screen video spoofing, (3) GPS Geolocation Radius Geofencing that locks attendance within legitimate office perimeters (e.g., 25-50m radius), and (4) Offline-First AES-256 encrypted SQLite for automatic sync upon reconnection.',
    category: 'mobile',
    status: 'wip',
    techStack: ['Flutter', 'Dart', 'TensorFlow Lite', 'CameraX', 'MediaPipe', 'GPS Geofencing', 'SQLite AES-256', 'Laravel API'],
    tech: ['Flutter', 'Dart', 'TensorFlow Lite', 'CameraX', 'MediaPipe', 'GPS Geofencing', 'SQLite AES-256', 'Laravel API'],
    year: 2024,
    image: '/images/face_presence_flutter.webp',
    impact: 'Biometric verification <300ms, 99.8% anti-spoofing accuracy, and 100% protection against mock GPS and attendance fraud.',
    metrics: [
      { label: 'Biometric', value: 'Face Mesh & Anti-Spoof' },
      { label: 'Geofence', value: 'GPS Radius Lock' },
      { label: 'Speed', value: '<300ms Offline Sync' },
    ],
    links: {},
    featured: true,
    color: '#E5A93C',
  },
  {
    id: 'proj-015',
    title: 'SalesPulse — Flutter Field Sales Tracking, Target KPI & Geo-Attendance',
    description: 'Enterprise Flutter mobile app for field sales teams: live GPS route tracking & visit itinerary, real-time sales target & KPI commission dashboard, and geo-tagged selfie anti-fake GPS field attendance.',
    longDescription:
      'Integrated Field Force Management & Sales Performance solution built with cross-platform Flutter: (1) Live Field Sales Tracking — real-time GPS route tracking, client visit schedule planning (itinerary), check-in/check-out logs, and nearby prospect mapping via Mapbox / Google Maps SDK, (2) Sales Target & KPI Performance Dashboard — monthly/quarterly target achievement monitoring (revenue vs quota), conversion funnel analysis (prospect, negotiation, closed-won), and live team incentive commission leaderboard, and (3) Field Sales Attendance & Geotagged Visit Verification — presence verification at client locations with precise GPS radius, live camera selfie (anti-mock GPS / anti-fake location), instant meeting notes, and offline-first SQLite sync for limited connectivity.',
    category: 'mobile',
    status: 'case-study',
    techStack: ['Flutter', 'Dart', 'BLoC / Riverpod', 'Mapbox / Google Maps SDK', 'Geolocator GPS', 'SQLite Offline-First', 'Camera API', 'Laravel REST API'],
    tech: ['Flutter', 'Dart', 'BLoC / Riverpod', 'Mapbox / Google Maps SDK', 'Geolocator GPS', 'SQLite Offline-First', 'Camera API', 'Laravel REST API'],
    year: 2024,
    image: '/images/sales_tracking_flutter.webp',
    impact: 'Increased field sales visit productivity by 52%, 100% geotagging attendance accuracy, and 3.4x faster monthly target closing.',
    metrics: [
      { label: 'Tracking', value: 'Live GPS & Route' },
      { label: 'Target KPI', value: 'Revenue & Quota Live' },
      { label: 'Attendance', value: 'Geotagged & Selfie' },
    ],
    links: {},
    featured: true,
    color: '#E5A93C',
  },
];

// ─── Milestones ───────────────────────────────────────────────────────────────

export const defaultMilestones: Milestone[] = [
  {
    id: 'ms-001',
    type: 'role',
    title: 'Senior Full-Stack & AI Systems Engineer',
    organisation: 'Prakarsa AI',
    period: '2024 — Present',
    description:
      'Principal engineer architecting modular enterprise SaaS & ERP solutions: full-suite business ERP (Finance, Accounting, Warehouse, HR, Purchasing), autonomous LinkedIn intelligence agents (Lunad), multi-agent HRMS screening engines, real-time biometric Face Recognition with 3D anti-spoofing, and high-throughput automation pipelines.',
    highlights: [
      'Architected modular enterprise ERP suite (CoreERP) spanning Finance, Accounting, Warehouse, HR, and Purchasing modules with multi-tier RBAC approval matrices',
      'Architected enterprise LLM & autonomous agent pipelines (Hermes / LangGraph) for multi-agent workflows',
      'Built Lunad — LinkedIn AI agent & intelligence platform with automated B2B outreach pipeline',
      'Engineered HRMS with biometric Face Recognition & anti-spoofing live camera validation with Flutter',
    ],
    location: 'Jakarta, Indonesia (Remote)',
    current: true,
    badge: 'Enterprise AI & SaaS',
    tags: ['Modular ERP', 'Enterprise LLM', 'Finance & Accounting', 'Biometrics & Anti-Spoofing', 'Flutter', 'FastAPI'],
  },
  {
    id: 'ms-002',
    type: 'role',
    title: 'Senior Software Engineer',
    organisation: 'Kerja Nasional',
    period: '2022 — 2024',
    description:
      'Led full-stack web and cross-platform Flutter engineering across enterprise portals and field applications: MBtech Flutter e-Catalog & Merchant App, multi-tenant Masjid Management System with real-time Display Boards, and Field Sales Tracking with GPS geofencing & KPI quotas.',
    highlights: [
      'Delivered MBtech Flutter e-Catalog & Merchant App (Android & iOS) with real-time stock sync and Laravel API backend',
      'Built multi-tenant Masjid Management System with real-time Flutter Display Board digital signage',
      'Engineered Field Sales Tracking app with live GPS radius geofencing, daily KPI targets & attendance',
    ],
    location: 'Jakarta, Indonesia',
    current: false,
    badge: 'Senior Engineering',
    tags: ['Flutter', 'Laravel', 'Field GPS Radius', 'React', 'MySQL', 'Digital Signage'],
  },
  {
    id: 'ms-003',
    type: 'role',
    title: 'Remote Mobile & Full-Stack Engineer (Flutter Early Adopter)',
    organisation: 'Distributed Remote Teams (Contract)',
    period: '2019 — 2022',
    description:
      'Early Flutter adopter immediately following the 1.0 release, delivering cross-platform iOS & Android applications and backend APIs for remote technology sprints and distributed client teams alongside leadership engagements.',
    highlights: [
      'Engineered high-performance 60fps Flutter mobile apps with clean BLoC/Provider state management and offline-first SQLite sync',
      'Bridged Laravel/PHP and Node.js RESTful microservices with reactive mobile interfaces across remote agile sprints',
      'Owned end-to-end mobile delivery from architecture and API integration through App Store and Google Play releases',
    ],
    location: 'Remote (Contract)',
    current: false,
    badge: 'Remote Engineering',
    tags: ['Flutter (Early Adopter)', 'Dart', 'BLoC State', 'Laravel API', 'Offline-First SQLite', 'Remote Sprints'],
  },
  {
    id: 'ms-004',
    type: 'role',
    title: 'Head of Mobile Software Development',
    organisation: 'PT Passion Abadi',
    period: '2019 — 2020',
    description:
      'Led mobile software engineering direction, architecture standards, and cross-platform delivery at PT Passion Abadi — aligning business stakeholders with practical mobile product execution and engineering quality governance.',
    highlights: [
      'Owned mobile engineering roadmap, cross-platform Flutter architecture standards, and production release governance',
      'Translated operational and business requirements into maintainable mobile applications and backend API contracts',
      'Mentored mobile developers on clean architecture, code reviews, performance profiling, and delivery discipline',
    ],
    location: 'Jakarta, Indonesia',
    current: false,
    badge: 'Engineering Leadership',
    tags: ['Mobile Leadership', 'Flutter Architecture', 'Release Governance', 'Team Mentoring', 'API Design'],
  },
  {
    id: 'ms-005',
    type: 'role',
    title: 'Mobile Development Leader',
    organisation: 'PT 3D',
    period: '2019 — 2020',
    description:
      'Directed mobile application development at PT 3D, overseeing technical design, sprint execution, and cross-platform mobile engineering from initial scoping through stable production deployment.',
    highlights: [
      'Directed mobile engineering sprints, technical architecture decisions, and hands-on Flutter/Dart implementation',
      'Coordinated backend API integration, QA verification, and troubleshooting to maintain reliable production builds',
      'Established reusable UI component patterns and clean state management workflows across mobile modules',
    ],
    location: 'Jakarta, Indonesia',
    current: false,
    badge: 'Technical Lead',
    tags: ['Mobile Dev Lead', 'Flutter', 'Dart', 'Sprint Execution', 'REST Integration', 'Production QA'],
  },
  {
    id: 'ms-006',
    type: 'role',
    title: 'Full-Stack Web Developer & Solutions Engineer',
    organisation: 'Freelance & Digital Agencies',
    period: '2013 — 2019',
    description:
      'Commenced professional software development in 2013. Designed and built 30+ custom web platforms, e-commerce stores, POS systems, and automated data scraping engines across Indonesian and international industries.',
    highlights: [
      'Built 30+ custom web applications with PHP, Laravel, Vanilla JavaScript (ES6+), MySQL, and REST APIs',
      'Engineered high-scale web scrapers extracting market intelligence across major Indonesian marketplaces',
      'Established deep software engineering discipline before transitioning into mobile & modern architectures',
    ],
    location: 'Jakarta, Indonesia',
    current: false,
    badge: 'Web Dev Foundation',
    tags: ['Full-Stack Web', 'PHP / Laravel', 'JavaScript (ES6+)', 'MySQL', 'Web Scraping', 'eCommerce'],
  },
  {
    id: 'ms-007',
    type: 'education',
    title: 'Informatics Engineering Degree',
    organisation: 'Universitas Bina Sarana Informatika (BSI)',
    period: '2010 — 2013',
    description:
      'Completed degree in Informatics Engineering at Universitas BSI (Bekasi, 2010 — 2013). Specialized in Software Engineering, database systems, and object-oriented architecture.',
    highlights: [
      'Universitas BSI Bekasi Graduate (Informatics Engineering, 2010 — 2013)',
      'Specialized in Software Engineering, Database Normalization & Object-Oriented Architecture',
      'Immediately launched professional full-stack web development career in 2013 upon graduation',
    ],
    location: 'Bekasi, West Java',
    current: false,
    badge: 'Computer Science',
    tags: ['Informatics Engineering', 'Software Architecture', 'Relational Databases', 'Algorithms'],
  },
];

// ─── Skills ───────────────────────────────────────────────────────────────────

export const defaultSkills: Skill[] = [
  // AI Engineering, LLMs & Automation
  { id: 'sk-026', name: 'AI Engineering', category: 'ai', level: 'expert', proficiency: 96, years: 3, icon: 'https://cdn.simpleicons.org/openai' },
  { id: 'sk-027', name: 'Large Language Models (LLM)', category: 'ai', level: 'expert', proficiency: 95, years: 3, icon: 'https://cdn.simpleicons.org/huggingface' },
  { id: 'sk-028', name: 'Prompt Engineering', category: 'ai', level: 'expert', proficiency: 95, years: 3, icon: 'https://cdn.simpleicons.org/anthropic' },
  { id: 'sk-029', name: 'RAG Architecture', category: 'ai', level: 'expert', proficiency: 93, years: 2, icon: 'https://cdn.simpleicons.org/pinecone' },
  { id: 'sk-030', name: 'Autonomous Agent AI', category: 'ai', level: 'expert', proficiency: 94, years: 2, icon: 'https://cdn.simpleicons.org/openai' },
  { id: 'sk-031', name: 'Hermes Agent', category: 'ai', level: 'expert', proficiency: 90, years: 2, icon: 'https://cdn.simpleicons.org/huggingface' },
  { id: 'sk-034', name: 'LangChain & LangGraph', category: 'ai', level: 'expert', proficiency: 92, years: 2, icon: 'https://cdn.simpleicons.org/langchain' },
  { id: 'sk-036', name: 'Workflow Automation (n8n/Langflow)', category: 'ai', level: 'expert', proficiency: 94, years: 3, icon: 'https://cdn.simpleicons.org/n8n' },
  { id: 'sk-032', name: 'Web Scraping & Pipelines', category: 'ai', level: 'expert', proficiency: 95, years: 7, icon: 'https://cdn.simpleicons.org/python' },
  { id: 'sk-033', name: 'Puppeteer / Playwright', category: 'ai', level: 'expert', proficiency: 92, years: 5, icon: 'https://cdn.simpleicons.org/puppeteer' },
  { id: 'sk-035', name: 'Face Recognition', category: 'ai', level: 'proficient', proficiency: 80, years: 2, icon: 'https://cdn.simpleicons.org/tensorflow' },

  // Mobile
  { id: 'sk-022', name: 'Flutter', category: 'mobile', level: 'expert', proficiency: 94, years: 6, icon: 'https://cdn.simpleicons.org/flutter' },
  { id: 'sk-023', name: 'Dart', category: 'mobile', level: 'expert', proficiency: 92, years: 6, icon: 'https://cdn.simpleicons.org/dart' },
  { id: 'sk-024', name: 'React Native', category: 'mobile', level: 'proficient', proficiency: 76, years: 2, icon: 'https://cdn.simpleicons.org/react' },
  { id: 'sk-025', name: 'Kotlin', category: 'mobile', level: 'proficient', proficiency: 72, years: 2, icon: 'https://cdn.simpleicons.org/kotlin' },

  // Frontend & Modern Web Development
  { id: 'sk-037', name: 'JavaScript (ES6+)', category: 'frontend', level: 'expert', proficiency: 98, years: 13, icon: 'https://cdn.simpleicons.org/javascript' },
  { id: 'sk-038', name: 'Vanilla JavaScript', category: 'frontend', level: 'expert', proficiency: 98, years: 13, icon: 'https://cdn.simpleicons.org/javascript' },
  { id: 'sk-039', name: 'Three.js & WebGL 3D', category: 'frontend', level: 'expert', proficiency: 92, years: 4, icon: 'https://cdn.simpleicons.org/threedotjs' },
  { id: 'sk-040', name: 'Full-Stack Web Dev', category: 'frontend', level: 'expert', proficiency: 96, years: 13, icon: 'https://cdn.simpleicons.org/html5' },
  { id: 'sk-001', name: 'React', category: 'frontend', level: 'expert', proficiency: 92, years: 4, icon: 'https://cdn.simpleicons.org/react' },
  { id: 'sk-002', name: 'TypeScript', category: 'frontend', level: 'expert', proficiency: 88, years: 3, icon: 'https://cdn.simpleicons.org/typescript' },
  { id: 'sk-003', name: 'Next.js', category: 'frontend', level: 'proficient', proficiency: 82, years: 2, icon: 'https://cdn.simpleicons.org/nextdotjs' },
  { id: 'sk-004', name: 'Tailwind CSS', category: 'frontend', level: 'expert', proficiency: 95, years: 4, icon: 'https://cdn.simpleicons.org/tailwindcss' },

  // Backend & Runtime
  { id: 'sk-007', name: 'Node.js', category: 'backend', level: 'expert', proficiency: 92, years: 5, icon: 'https://cdn.simpleicons.org/nodedotjs' },
  { id: 'sk-006', name: 'Laravel', category: 'backend', level: 'expert', proficiency: 96, years: 6, icon: 'https://cdn.simpleicons.org/laravel' },
  { id: 'sk-008', name: 'PHP', category: 'backend', level: 'expert', proficiency: 94, years: 6, icon: 'https://cdn.simpleicons.org/php' },
  { id: 'sk-009', name: 'REST API Design', category: 'backend', level: 'expert', proficiency: 92, years: 5, icon: 'https://cdn.simpleicons.org/postman' },
  { id: 'sk-041', name: 'ERP Systems Architecture', category: 'backend', level: 'expert', proficiency: 94, years: 5, icon: 'https://cdn.simpleicons.org/laravel' },

  // Database
  { id: 'sk-011', name: 'MySQL', category: 'database', level: 'expert', proficiency: 90, years: 6, icon: 'https://cdn.simpleicons.org/mysql' },
  { id: 'sk-012', name: 'PostgreSQL', category: 'database', level: 'proficient', proficiency: 82, years: 3, icon: 'https://cdn.simpleicons.org/postgresql' },
  { id: 'sk-013', name: 'Redis', category: 'database', level: 'proficient', proficiency: 78, years: 3, icon: 'https://cdn.simpleicons.org/redis' },
  { id: 'sk-014', name: 'Prisma ORM', category: 'database', level: 'proficient', proficiency: 75, years: 1, icon: 'https://cdn.simpleicons.org/prisma' },

  // DevOps
  { id: 'sk-015', name: 'Docker', category: 'devops', level: 'proficient', proficiency: 80, years: 3, icon: 'https://cdn.simpleicons.org/docker' },
  { id: 'sk-016', name: 'AWS', category: 'devops', level: 'proficient', proficiency: 74, years: 2, icon: 'https://cdn.simpleicons.org/amazonaws' },
  { id: 'sk-017', name: 'CI/CD', category: 'devops', level: 'proficient', proficiency: 76, years: 3, icon: 'https://cdn.simpleicons.org/githubactions' },

  // Tools
  { id: 'sk-019', name: 'Git & Version Control', category: 'tools', level: 'expert', proficiency: 95, years: 6, icon: 'https://cdn.simpleicons.org/git' },
  { id: 'sk-020', name: 'Figma', category: 'tools', level: 'proficient', proficiency: 72, years: 3, icon: 'https://cdn.simpleicons.org/figma' },
  { id: 'sk-021', name: 'Postman', category: 'tools', level: 'expert', proficiency: 90, years: 5, icon: 'https://cdn.simpleicons.org/postman' },
];

// ─── Certificates & Credentials ───────────────────────────────────────────────

export const defaultCertificates: Certificate[] = [
  {
    id: 'cert-001',
    title: 'Expert to Large Language Models',
    issuer: 'IBM SkillsBuild',
    issueDate: '31 Jul 2026',
    credentialId: 'ALM-COURSE_4058915',
    credentialUrl: 'https://skillsbuild.org',
    image: '/cert/cert1.webp',
    hours: '1.5 Hours',
    description: 'Comprehensive curriculum on Large Language Models (LLMs), attention mechanisms, foundation architectures, tokenization, prompt strategies, and enterprise generative AI solutions.',
    skills: ['Large Language Models', 'Generative AI', 'Foundation Models', 'Prompt Engineering', 'NLP'],
    category: 'ai',
    featured: true,
  },
  {
    id: 'cert-002',
    title: 'Intelligent by Design: Build an AI Agent',
    issuer: 'IBM SkillsBuild',
    issueDate: '05 Aug 2026',
    credentialId: 'ALM-COURSE_3946359',
    credentialUrl: 'https://skillsbuild.org',
    image: '/cert/cert2.webp',
    hours: '3.5 Hours',
    description: 'Architectural patterns for autonomous AI agents, tool calling, reasoning execution loops (ReAct), contextual memory persistence, and multi-agent system coordination.',
    skills: ['AI Agents', 'Autonomous Systems', 'Tool Calling', 'ReAct Pattern', 'Agentic Workflows'],
    category: 'ai',
    featured: true,
  },
  {
    id: 'cert-003',
    title: 'Build an AI Agent (Digital Credential Badge)',
    issuer: 'IBM SkillsBuild',
    issueDate: '05 Aug 2026',
    credentialId: 'Credly-Badge-NytbggUR',
    credentialUrl: 'https://www.credly.com/go/NytbggUR',
    image: '/cert/cert3.webp',
    hours: 'Credly Verified',
    description: 'Official IBM SkillsBuild digital credential badge issued through Credly validating proficiency in designing, evaluating, and operationalizing autonomous AI agents.',
    skills: ['AI Agents', 'Credly Verified', 'Autonomous AI', 'System Architecture'],
    category: 'ai',
    featured: true,
  },
  {
    id: 'cert-004',
    title: 'AI Productivity & AI API Integration for Developers',
    issuer: 'Hacktiv8 Indonesia x Google.org',
    issueDate: '09 Aug 2026',
    credentialId: '09342/H8/CSR/MBA2/VIII/2026',
    credentialUrl: 'https://hacktiv8.com',
    image: '/cert/cert4.webp',
    hours: '10 Hours',
    description: 'Intensive program hosted by Hacktiv8 as part of the AI Opportunity Fund: Asia-Pacific in collaboration with AVPN, supported by Google.org. Focused on AI API integration, developer productivity tooling, and production-grade AI solutions.',
    skills: ['AI API Integration', 'Hacktiv8', 'Google.org', 'Developer Productivity', 'Production AI'],
    category: 'ai',
    featured: true,
  },
  {
    id: 'cert-006',
    title: 'Prompt Engineering & Programming with OpenAI',
    issuer: 'Columbia+',
    issueDate: '13 Oct 2026',
    credentialId: '197037429',
    credentialUrl: '/cert/columbia_certificate.pdf',
    image: '/cert/cert5.webp',
    hours: 'Executive Certified',
    description: 'Executive curriculum by Columbia+ certifying proficiency in Prompt Engineering & Programming with OpenAI, covering prompt optimization strategies, programmatic API integration, function calling, and structured outputs.',
    skills: ['Prompt Engineering', 'OpenAI API', 'LLM Programming', 'Columbia+', 'Generative AI'],
    category: 'ai',
    featured: true,
  },
];

// ─── Default Articles / Blog Posts ──────────────────────────────────────────

export const defaultArticles: Article[] = [
  {
    id: 'art-001',
    slug: 'arsitektur-multi-agent-system-production',
    title: 'Arsitektur Multi-Agent System & ReAct Pattern pada Production Backend',
    excerpt: 'Membahas orkestrasi autonomous AI agent, contextual memory persistence, dan fault-tolerant tool calling untuk pemrosesan data skala perusahaan.',
    category: 'AI & Automation',
    tags: ['AI Agents', 'ReAct Pattern', 'Tool Calling', 'FastAPI', 'Production AI'],
    coverImage: '/cert/cert2.webp',
    readTime: '6 min read',
    readCount: 184,
    published: true,
    featured: true,
    publishedAt: '2026-08-15',
    attachments: [
      {
        id: 'att-001',
        name: 'Enterprise-MultiAgent-Architecture-Blueprint.pdf',
        url: '#',
        size: '2.4 MB',
        type: 'pdf',
      },
    ],
    content: `## Pendahuluan

Dalam implementasi Large Language Models (LLM) di tingkat enterprise, pendekatan single-prompt sering kali tidak memadai untuk menangani workflow bisnis yang multi-tahap, deterministik, dan membutuhkan verifikasi bertingkat.

Artikel ini membedah arsitektur **Multi-Agent System** berbasis pola *Reasoning + Acting (ReAct)* yang dirancang untuk keandalan tinggi dan isolasi state.

---

### 1. Arsitektur Orquestrator & Specialized Agents

Alih-alih membiarkan satu model memproses seluruh instruksi, sistem dibagi menjadi peran-peran modular:
- **Supervisor / Orchestrator Agent:** Bertindak sebagai task planner, memecah instruksi kompleks menjadi sub-tasks terstruktur.
- **Worker / Tool Agents:** Agen spesialis dengan domain terbatas (misal: SQL Query Runner, CRM Fetcher, Document Parser).
- **Critic / Validator Agent:** Memverifikasi integritas output sebelum dikirimkan ke downstream service.

\`\`\`python
# Orchestration Routing Example
async def route_task(state: AgentState) -> str:
    plan = await orchestrator_llm.generate_plan(state.query)
    if plan.requires_db_lookup:
        return "sql_agent"
    elif plan.requires_external_enrichment:
        return "scraper_agent"
    return "synthesizer"
\`\`\`

---

### 2. Contextual Memory & Guardrails

Tantangan utama sistem agentic adalah pencegahan *infinite reasoning loops* dan *hallucination*. Solusi yang diterapkan:
1. **Bounded Step Execution:** Setiap eksekusi dibatasi maksimal 5 putaran iterasi ReAct.
2. **Deterministic Fallback:** Jika agen gagal menyelesaikan tool calling setelah 2 kali retry, kendali dialihkan ke *human-in-the-loop* checkpoint.

Dokumen blueprint arsitektur lengkap dapat diunduh pada lampiran di bawah ini.`,
  },
  {
    id: 'art-002',
    slug: 'optimalisasi-60fps-canvas-parallax-flutter-web',
    title: 'Optimalisasi 60 FPS Canvas & Complex Parallax pada Web Graphics',
    excerpt: 'Teknik optimasi rendering HTML5 Canvas 2D, sprite pre-rendering, dan zero-garbage-collection loop untuk visual interaktif super mulus.',
    category: 'System Architecture',
    tags: ['Graphics', 'Canvas 2D', 'Performance', 'Web Performance', 'Parallax'],
    coverImage: '/images/dbram_studio.webp',
    readTime: '5 min read',
    readCount: 128,
    published: true,
    featured: false,
    publishedAt: '2026-07-28',
    attachments: [
      {
        id: 'att-002',
        name: 'Canvas-Pipeline-Benchmark-Report.pdf',
        url: '#',
        size: '1.8 MB',
        type: 'pdf',
      },
    ],
    content: `## Mengapa Frame Drops Terjadi di Web Graphics?

Efek visual interaktif seperti particle mesh, constellation canvas, dan multi-layer depth parallax sering kali mengalami stutter jika tidak di-render dengan hati-hati. 

Penyebab utamanya adalah:
1. **Garbage Collection (GC) Thrashing:** Mengalokasikan objek baru di dalam fungsi \`requestAnimationFrame\` loop per frame.
2. **Expensive Context Calls:** Penggunaan berulang \`ctx.shadowBlur\` dan gradien dinamis yang memaksa GPU melakukan rasterisasi berulang.

---

### Strategi Optimasi

#### 1. Radial Sprite Pre-Caching
Alih-alih menggambar gradien di setiap frame:

\`\`\`typescript
// Buat offscreen canvas sekali, lalu drawImage di main render loop
function makeRadialSprite(inner: string, outer: string): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const g = c.getContext('2d')!;
  const rad = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  rad.addColorStop(0, inner);
  rad.addColorStop(1, outer);
  g.fillStyle = rad;
  g.fillRect(0, 0, 64, 64);
  return c;
}
\`\`\`

#### 2. Throttled Scroll & Visibility Observer
Canvas otomatis di-pause saat berada di luar viewport layar atau saat tab browser diminimalkan (\`document.hidden\`), menghemat daya baterai dan sumber daya CPU secara drastis.`,
  },
];
