export interface ContentImage {
  src: string;
  caption?: string;
}

export type ProjectMediaSection = 'hero' | 'planning' | 'architecture' | 'implementation' | 'results' | 'gallery';

export interface ProjectMediaItem extends ContentImage {
  section: ProjectMediaSection;
}

export interface ProjectSectionMedia {
  hero: ProjectMediaItem[];
  planning: ProjectMediaItem[];
  architecture: ProjectMediaItem[];
  implementation: ProjectMediaItem[];
  results: ProjectMediaItem[];
  gallery: ProjectMediaItem[];
}

export interface Technology {
  id?: string;
  name: string;
  sort_order: number;
}

export interface LabTool {
  id?: string;
  name: string;
  sort_order: number;
}

export interface LabStep {
  id?: string;
  step_number: number;
  description: string;
  command_used?: string;
  explanation?: string;
}

export interface Project {
  id: string;
  title: string;
  category: 'Development' | 'Cybersecurity';
  problem: string;
  solution: string;
  lessons: string;
  hero_outcome?: string;
  quick_snapshot?: string;
  status?: 'live' | 'archived' | 'development';
  duration?: string;
  start_date?: string;
  end_date?: string;
  team_size?: string;
  my_role?: string;
  overview?: string;
  goals?: string;
  planning?: string;
  solution_design?: string;
  implementation?: string;
  challenges?: string;
  results?: string;
  reflection?: string;
  top_achievements?: string;
  cta?: string;
  github_url?: string;
  demo_url?: string;
  image_url?: string;
  media?: ProjectMediaItem[];
  technologies?: Technology[];
  featured?: boolean;
  sort_order?: number;
  created_at?: string;
  updated_at?: string;
  slug?: string;
}

export interface Lab {
  id: string;
  title: string;
  objective: string;
  tools: LabTool[];
  steps: LabStep[];
  media?: ContentImage[];
  stepMedia?: ContentImage[];
  commands?: string;
  pdf_url?: string;
  outcome: string;
  results?: string;
  discussion?: string;
  conclusion?: string;
  sort_order?: number;
  created_at?: string;
  updated_at?: string;
  slug?: string;
}

export interface AboutData {
  name: string;
  title: string;
  bio: string[];
  email: string;
  github: string;
  linkedin: string;
  x: string;
  whatsapp: string;
  facebook: string;
}

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  is_read: boolean;
  received_at: string;
}
