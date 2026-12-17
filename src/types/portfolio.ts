export const themeModes = ["light", "dark", "system"] as const;
export type ThemeMode = (typeof themeModes)[number];

export const themePresets = ["indigo"] as const;
export type ThemePreset = (typeof themePresets)[number];

export const sectionIds = [
  "home",
  "about",
  "skills",
  "projects",
  "experience",
  "education",
  "contact",
] as const;
export type SectionId = (typeof sectionIds)[number];

export const skillIconNames = ["code", "layout", "server", "compass"] as const;
export type SkillIconName = (typeof skillIconNames)[number];

export interface SiteConfig {
  brand: string;
  title: string;
  description: string;
  url: string;
  locale: string;
  keywords: string[];
  copyrightYear: string;
  logo: string;
  sampleNotice?: string;
}

export interface Profile {
  name: string;
  designation: string;
  introduction: string;
  about: string[];
  location: string;
  availableForOpportunities: boolean;
  availabilityLabel: string;
  unavailableLabel: string;
  image: string;
  imageAlt: string;
  resumeUrl: string;
  resumeLabel: string;
  projectsLabel: string;
}

export interface SocialLink {
  label: string;
  href: string;
}

export interface Socials {
  github: string;
  linkedin: string;
  email: string;
  additional?: SocialLink[];
}

export interface ThemeConfig {
  defaultMode: ThemeMode;
  preset: ThemePreset;
}

export interface HomeSection {
  id: "home";
  label: string;
  enabled: boolean;
}

export interface ContentSection {
  id: Exclude<SectionId, "home">;
  label: string;
  enabled: boolean;
  eyebrow: string;
  title: string;
  description: string;
}

export interface PortfolioSections {
  home: HomeSection;
  about: ContentSection & { id: "about" };
  skills: ContentSection & { id: "skills" };
  projects: ContentSection & { id: "projects" };
  experience: ContentSection & { id: "experience" };
  education: ContentSection & { id: "education" };
  contact: ContentSection & { id: "contact" };
}

export interface SkillGroup {
  name: string;
  icon: SkillIconName;
  items: string[];
}

export interface Project {
  name: string;
  summary: string;
  technologies: string[];
  image: string;
  imageAlt: string;
  liveUrl?: string;
  repositoryUrl?: string;
}

export interface ExperienceItem {
  role: string;
  organization: string;
  location: string;
  start: string;
  end: string;
  summary: string;
  highlights: string[];
}

export interface EducationItem {
  credential: string;
  organization: string;
  location: string;
  start: string;
  end: string;
  summary: string;
}

export interface Portfolio {
  site: SiteConfig;
  profile: Profile;
  socials: Socials;
  theme: ThemeConfig;
  sectionOrder: SectionId[];
  sections: PortfolioSections;
  skills: SkillGroup[];
  projects: Project[];
  experience: ExperienceItem[];
  education: EducationItem[];
}

export interface NavigationItem {
  id: SectionId;
  label: string;
}
