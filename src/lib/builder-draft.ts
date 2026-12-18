import { sectionIds, type PortfolioSections, type SectionId, type ThemeMode } from "@/types/portfolio";

export type DraftRecord = {
  id: string;
  published: boolean;
  publicSlug: string;
  site: {
    brand: string;
    title: string;
    description: string;
    url: string;
    locale: string;
    keywords: string[];
    copyrightYear: string;
    logo: string;
    sampleNotice?: string | null;
  } | null;
  profile: {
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
  } | null;
  socials: {
    github: string;
    linkedin: string;
    email: string;
    additional?: { label: string; href: string }[];
  } | null;
  theme: { defaultMode: ThemeMode; preset: "indigo" } | null;
  sectionOrder: SectionId[] | null;
  sections: PortfolioSections | null;
  skills: { id: string; name: string; icon: "code" | "layout" | "server" | "compass"; items: string[] }[];
  projects: {
    id: string;
    name: string;
    summary: string;
    technologies: string[];
    image: string;
    imageAlt: string;
    liveUrl?: string;
    repositoryUrl?: string;
  }[];
  experience: {
    id: string;
    role: string;
    organization: string;
    location: string;
    start: string;
    end: string;
    summary: string;
    highlights: string[];
  }[];
  education: {
    id: string;
    credential: string;
    organization: string;
    location: string;
    start: string;
    end: string;
    summary: string;
  }[];
};

export function blankSections(): PortfolioSections {
  return {
    home: { id: "home", label: "", enabled: true },
    about: { id: "about", label: "", enabled: true, eyebrow: "", title: "", description: "" },
    skills: { id: "skills", label: "", enabled: true, eyebrow: "", title: "", description: "" },
    projects: { id: "projects", label: "", enabled: true, eyebrow: "", title: "", description: "" },
    experience: { id: "experience", label: "", enabled: true, eyebrow: "", title: "", description: "" },
    education: { id: "education", label: "", enabled: true, eyebrow: "", title: "", description: "" },
    contact: { id: "contact", label: "", enabled: true, eyebrow: "", title: "", description: "" },
  };
}

export const defaultSectionOrder = [...sectionIds];
