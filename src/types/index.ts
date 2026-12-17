// ─── Core Domain Types ──────────────────────────────────────────────────────

export type ProjectStatus = 'live' | 'archived' | 'wip' | 'private' | 'case-study' | 'completed';
export type ProjectCategory = 'web' | 'mobile' | 'api' | 'saas' | 'oss';
export type SkillLevel = 'expert' | 'proficient' | 'familiar';
export type SkillCategory = 'frontend' | 'backend' | 'devops' | 'database' | 'tools' | 'mobile' | 'ai';
export type MilestoneType = 'role' | 'education' | 'achievement' | 'project';

// ─── Project ────────────────────────────────────────────────────────────────

export interface Project {
  id: string;
  title: string;
  description: string;
  longDescription: string;
  category: ProjectCategory;
  status: ProjectStatus;
  techStack: string[];
  tech?: string[];
  year: number;
  yearLabel?: string;
  metrics: ProjectMetric[];
  architectureHighlights?: Array<{ title: string; detail: string }>;
  links: ProjectLinks;
  link?: string;
  image?: string;
  images?: string[];
  imageCaptions?: string[];
  impact?: string;
  featured: boolean;
  color: string;
}

export interface ProjectMetric {
  label: string;
  value: string;
}

export interface ProjectLinks {
  live?: string;
  github?: string;
  caseStudy?: string;
}

// ─── Milestone / Career Timeline ────────────────────────────────────────────

export interface Milestone {
  id: string;
  type: MilestoneType;
  title: string;
  organisation: string;
  period: string;
  description: string;
  highlights: string[];
  location: string;
  current: boolean;
  badge?: string;
  tags?: string[];
}

// ─── Skill ──────────────────────────────────────────────────────────────────

export interface Skill {
  id: string;
  name: string;
  category: SkillCategory;
  level: SkillLevel;
  proficiency: number; // 0-100
  years: number;
  icon?: string;
}

export interface SkillGroup {
  category: SkillCategory;
  label: string;
  skills: Skill[];
}

// ─── Admin / System Config ───────────────────────────────────────────────────

export interface SystemConfig {
  ownerName: string;
  ownerTitle: string;
  ownerSubtitle?: string;
  ownerEmail: string;
  ownerGithub: string;
  ownerLinkedIn: string;
  ownerLocation: string;
  ownerBio: string;
  heroTagline: string;
  ownerAvatar?: string;
  availableForWork: boolean;
  updatedAt: string;
}

export interface AdminSession {
  authenticated: boolean;
  expiresAt: number; // unix ms
  token: string;
}

// ─── Certificate & Credentials ──────────────────────────────────────────────

export interface Certificate {
  id: string;
  title: string;
  issuer: string;
  issueDate: string;
  credentialId?: string;
  credentialUrl?: string;
  image?: string;
  hours?: string;
  description?: string;
  skills: string[];
  category: 'ai' | 'cloud' | 'mobile' | 'backend' | 'academic';
  featured?: boolean;
}

// ─── Article / Blog ──────────────────────────────────────────────────────────

export interface ArticleAttachment {
  id: string;
  name: string;
  url: string;
  size?: string;
  type?: 'pdf' | 'doc' | 'archive' | 'link';
}

export interface Article {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  content: string;
  coverImage?: string;
  category: string;
  tags: string[];
  readTime: string;
  readCount: number;
  published: boolean;
  featured?: boolean;
  attachments?: ArticleAttachment[];
  publishedAt: string;
  updatedAt?: string;
}

export interface AdminStore {
  projects: Project[];
  milestones: Milestone[];
  skills: Skill[];
  certificates?: Certificate[];
  articles?: Article[];
  config: SystemConfig;
  version?: number;
}

// ─── UI State ────────────────────────────────────────────────────────────────

export interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  children: React.ReactNode;
}

export interface FilterOption {
  value: string;
  label: string;
}

export type ProjectFilter = ProjectCategory | 'all';
