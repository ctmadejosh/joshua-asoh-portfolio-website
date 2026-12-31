import type { LucideIcon } from "lucide-react";
import {
  Award,
  BarChart3,
  BookOpen,
  Boxes,
  Briefcase,
  CalendarClock,
  Camera,
  CodeXml,
  DollarSign,
  FileText,
  FlaskConical,
  Gamepad2,
  Globe,
  GraduationCap,
  Handshake,
  HeartHandshake,
  Inbox,
  Languages,
  LineChart,
  ClipboardCheck,
  Map,
  MessageCircleQuestion,
  Search,
  Sparkles,
  UserPlus,
  Video,
  Workflow,
} from "lucide-react";
import graduation from "@/assets/gallery/ccsu-graduation.jpg";
import labBench from "@/assets/gallery/biolaunch-lab.jpg";
import { NAV_PAGES } from "./site";

/**
 * What drops down under each item of the main menu. Written for someone who
 * doesn't work in tech: a short name, then what it is in everyday words.
 *
 * Adding a case study? Give it a line under "Work" here too. A browser test
 * (e2e/menus.spec.ts) fails if one is missing.
 */
export type MenuLink = { label: string; detail: string; to: string; icon: LucideIcon };

export type MenuPanel = {
  title: string;
  intro: string;
  /** Text of the button to the page itself. */
  all: string;
  groups: { heading: string; links: MenuLink[] }[];
  /** An optional picture card on the right, on wide screens. */
  feature?: { image: string; label: string; detail: string; to: string };
};

type NavPath = (typeof NAV_PAGES)[number]["to"];

/** Keyed by the page's path in NAV_PAGES. A page with no entry is a plain link. */
export const MENU_PANELS: Partial<Record<NavPath, MenuPanel>> = {
  "/about": {
    title: "Who I am",
    intro: "How I got from school IT support to building tools for engineers.",
    all: "About me",
    groups: [
      {
        heading: "My story",
        links: [
          { label: "The road here", detail: "Every stop since 2022, one at a time", to: "/about#journey-heading", icon: Map },
          { label: "Photos", detail: "Moments from work, school and events", to: "/about#gallery-heading", icon: Camera },
        ],
      },
      {
        heading: "Beyond the job",
        links: [
          { label: "Community", detail: "Mentoring, committees and volunteering", to: "/about#community-heading", icon: Handshake },
          { label: "Notes", detail: "Things I've written about what I'm building", to: "/notes", icon: BookOpen },
        ],
      },
    ],
    feature: { image: labBench, label: "Along the way", detail: "See the photos", to: "/about#gallery-heading" },
  },
  "/work": {
    title: "Work I've done",
    intro: "The story behind each one: the problem, what I did and how it turned out.",
    all: "All case studies",
    groups: [
      {
        heading: "On the job",
        links: [
          { label: "ATLAS", detail: "The tools 4,000+ engineers work with", to: "/work/atlas-developer-platform", icon: Boxes },
          { label: "Easier first weeks", detail: "Helping new engineers set themselves up", to: "/work/self-service-onboarding", icon: UserPlus },
          { label: "Company AI assistant", detail: "Answers questions from company guides", to: "/work/documentation-chatbot", icon: MessageCircleQuestion },
          { label: "Lab inventory", detail: "Keeps count of a research lab's supplies", to: "/work/lab-inventory-system", icon: FlaskConical },
        ],
      },
      {
        heading: "Websites",
        links: [
          { label: "VNS Caregivers", detail: "My family's home care agency", to: "/work/vns-caregivers-website", icon: HeartHandshake },
          { label: "Metro Testing", detail: "My family's exam center", to: "/work/metro-testing-website", icon: ClipboardCheck },
          { label: "This website", detail: "How the site you're on is built and run", to: "/work/this-website", icon: Globe },
        ],
      },
      {
        heading: "My own apps",
        links: [
          { label: "Mụta Igbo", detail: "Learn Igbo phrases for your day", to: "/work/muta-igbo", icon: Languages },
          { label: "Social planner", detail: "One place to schedule social media posts", to: "/work/social-planner", icon: CalendarClock },
          { label: "Josh's Edits", detail: "How my raw clips become finished videos", to: "/work/video-editing-workflow", icon: Video },
        ],
      },
    ],
  },
  "/projects": {
    title: "Things I build for myself",
    intro: "Apps, games and experiments from outside work, with links to try them or see how they work.",
    all: "All projects",
    groups: [
      {
        heading: "Try them",
        links: [
          { label: "Rosewood Rounds", detail: "A cozy study game for nursing students", to: "/projects#rosewood-rounds", icon: Gamepad2 },
          { label: "Igbo learning app", detail: "Everyday phrases and how to say them", to: "/projects#muta-igbo", icon: Languages },
          { label: "AI Tools", detail: "Ready-made instructions for AI helpers", to: "/projects#ai-tools", icon: Sparkles },
        ],
      },
      {
        heading: "AI experiments",
        links: [
          { label: "AgentFlow", detail: "Several AI helpers sharing one job", to: "/projects#agentflow", icon: Workflow },
          { label: "Kate AI", detail: "Answers questions about stocks", to: "/projects#kate-ai", icon: LineChart },
          { label: "Lead finder", detail: "Finds people online asking about home care", to: "/projects#lead-generation", icon: Search },
        ],
      },
    ],
    feature: {
      image: "/thumbs/rosewood-rounds.jpg",
      label: "Rosewood Rounds",
      detail: "Walk a small town as its doctor",
      to: "/projects#rosewood-rounds",
    },
  },
  "/experience": {
    title: "Jobs and school",
    intro: "Where I've worked, what I studied and what I'm certified in.",
    all: "Where I've worked",
    groups: [
      {
        heading: "School",
        links: [
          { label: "Education", detail: "Central Connecticut State University", to: "/experience#education", icon: GraduationCap },
          { label: "Certifications", detail: "Courses and exams, including AWS in progress", to: "/experience#certifications", icon: Award },
        ],
      },
      {
        heading: "Work history",
        links: [
          { label: "Jobs and internships", detail: "Every role since 2022, newest first", to: "/experience", icon: Briefcase },
          { label: "Resume", detail: "The short version of all this", to: "/resume", icon: FileText },
          { label: "Coding activity", detail: "How often I write code", to: "/coding", icon: CodeXml },
        ],
      },
    ],
    feature: { image: graduation, label: "CCSU, December 2025", detail: "Now working on my master's", to: "/experience#education" },
  },
};

/** The private admin page's sections: its tabs, and the header's Admin menu once signed in. */
export const ADMIN_TABS = [
  { id: "messages", label: "Messages", icon: Inbox },
  { id: "sites", label: "Sites", icon: Globe },
  { id: "costs", label: "Costs", icon: DollarSign },
  { id: "analytics", label: "Analytics", icon: BarChart3 },
] as const;
