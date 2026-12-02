/**
 * ═══════════════════════════════════════════════════════════════
 *  CENTRAL PROFILE CONFIGURATION
 *  Everything personal on the site is edited HERE — no need to
 *  search through components.
 *
 *  • Add an internship/job  → append an object to `experience`
 *  • Add a skill            → add a string to a category in `skills`
 *  • Add a featured project → append an object to `featuredProjects`
 *  • Replace the resume     → overwrite public/resume.pdf (no code change)
 * ═══════════════════════════════════════════════════════════════
 */
import type { EducationItem, ExperienceItem, FeaturedProject, SkillCategory } from "@/types";

export const profile = {
  /** Shown in the hero, top bar, footer and page title. */
  name: "Shubh Himangi",
  /** Full name used in structured data (SEO). */
  fullName: "Shubh Himangi",
  /** One short title shown under your name. Change it here whenever you like. */
  headline: "AI & Machine Learning Engineer",

  /** One-liner shown under the headline in the hero. */
  tagline: "Building knowledge-driven AI systems with LLMs, RAG and graph databases.",

  /** Hero introduction. Keep it factual and in your own voice. */
  intro:
    "I'm pursuing an M.Tech in Computer Science and Engineering (AI/ML) at BIT Mesra. My work is in Generative AI, knowledge graphs and data science. I like turning scattered documents and data into systems people can ask questions of, most recently a retrieval-augmented knowledge assistant built on Neo4j during my internship at Siemens.",

  email: "shubhimangi01@gmail.com",
  phone: { display: "+91 9801016724", href: "tel:+919801016724" },
  location: "India",

  github: {
    username: "himangishubh01",
    url: "https://github.com/himangishubh01",
  },
  linkedin: {
    url: "https://www.linkedin.com/in/shubh-himangi-b26865273/",
  },
  leetcode: {
    /** Optional. Paste your LeetCode profile URL here to list it in search-engine structured data. */
    url: null as string | null,
  },

  resume: {
    /** File lives in /public. Replace the PDF, keep the name — no code changes needed. */
    path: "/resume.pdf",
    downloadName: "Shubh_Himangi_Resume.pdf",
  },

  /**
   * Profile photo. Save your picture as public/profile.jpg (a square-ish,
   * well-lit portrait works best). Until the file exists, a neutral
   * placeholder with your initials is shown. Different filename? Change it here.
   */
  photo: "/profile.jpg" as string | null,
} as const;

export const about = {
  paragraphs: [
    "I'm pursuing an M.Tech in Computer Science and Engineering (AI/ML) at BIT Mesra, Ranchi, building on a B.Tech in Computer Science and Engineering from Hemwati Nandan Bahuguna Garhwal University (2025). I also qualified GATE DA 2026.",
    "My work started with classical machine learning (customer segmentation and network intrusion detection) and has moved towards Generative AI: LLM-based assistants, retrieval-augmented generation and knowledge graphs.",
    "Through internships at Siemens Technology and Services and Siemens Energy India, I've worked on a knowledge assistant built on Neo4j and Qwen models, and on AI-driven business-process automation and analytics.",
    "I'm looking to work on real-world AI/ML applications, intelligent systems and Generative AI solutions, and to keep learning through research and hands-on engineering during my M.Tech and beyond.",
  ],
  interests: [
    "Artificial Intelligence & Machine Learning",
    "Data Science & Analytics",
    "Generative AI",
    "Large Language Models",
    "Retrieval-Augmented Generation",
    "Natural Language Processing",
    "Knowledge Graphs",
    "Graph Databases",
    "Computer Vision",
    "Intelligent Automation",
    "Predictive Analytics",
  ],
} as const;

export const education: EducationItem[] = [
  {
    id: "mtech-bit",
    degree: "M.Tech in Computer Science and Engineering (AI/ML)",
    institution: "Birla Institute of Technology (BIT), Mesra",
    location: "Ranchi, Jharkhand, India",
    period: "Aug 2025 – May 2027 (expected)",
    status: "ongoing",
    statusLabel: "Currently pursuing",
  },
  {
    id: "btech-hnbgu",
    degree: "B.Tech in Computer Science and Engineering",
    institution: "Hemwati Nandan Bahuguna Garhwal University",
    location: "Srinagar, Uttarakhand, India",
    period: "Dec 2021 – Jun 2025",
    status: "completed",
    statusLabel: "Completed 2025",
  },
];

/**
 * Newest first. To add a new role, copy one object and edit it.
 * Keep employer-related descriptions high-level — no confidential details.
 */
export const experience: ExperienceItem[] = [
  {
    id: "siemens-energy",
    company: "Siemens Energy India Limited",
    /** Save the official logo as public/logos/siemens-energy.svg (or .png and change this path). */
    logo: "/logos/siemens-energy.webp",
    role: "AI Intern – GT Sales",
    period: "Sep 2026 – Dec 2026",
    location: "Gurugram, India",
    status: "ongoing",
    statusNote: "Ongoing, scheduled to end 14 December 2026",
    summary:
      "Working on AI-driven business automation, data analytics and intelligent process improvement for sales workflows.",
    responsibilities: [
      "Exploring AI-driven business process automation.",
      "Working with Power Automate and exploring Salesforce-related automation workflows.",
      "Working on data analytics and reporting.",
      "Developing an understanding of business requirements and intelligent workflow solutions.",
      "Exploring ways to improve transparency between customers and sales teams through analytics and dashboards.",
    ],
    technologies: ["Power Automate", "Salesforce Workflows", "Data Analytics", "Dashboards", "Python"],
  },
  {
    id: "siemens-tech",
    company: "Siemens Technology and Services Pvt. Ltd.",
    /** Save the official logo as public/logos/siemens.svg (or .png and change this path). */
    logo: "/logos/siemens.png",
    role: "AI / Data Science Intern",
    period: "Jun 2026 – Aug 2026",
    location: "Mumbai, India",
    status: "completed",
    summary:
      "Worked on an AI-powered knowledge assistant combining Knowledge Graphs, Large Language Models and Retrieval-Augmented Generation.",
    responsibilities: [
      "Developed an AI-powered knowledge assistant.",
      "Worked with Neo4j as a graph database for knowledge storage and retrieval.",
      "Integrated the Qwen Large Language Model and used Qwen embedding models.",
      "Worked on document ingestion and metadata extraction.",
      "Explored semantic retrieval and knowledge-based question answering.",
      "Worked on multilingual capabilities supporting 50+ languages.",
    ],
    technologies: ["Neo4j", "Python", "Qwen LLM", "Qwen Embeddings", "RAG", "Knowledge Graphs"],
    project: "NeoGuide – AI-Powered Knowledge Assistant",
  },
];

/** Add/remove skills freely — just edit the string lists. No ratings by design. */
export const skills: SkillCategory[] = [
  {
    id: "languages",
    title: "Programming Languages",
    icon: "code",
    skills: ["Python", "C++ (Foundational)"],
  },
  {
    id: "ai-ml",
    title: "AI & Machine Learning",
    icon: "brain",
    skills: [
      "Artificial Intelligence",
      "Machine Learning",
      "Deep Learning",
      "Natural Language Processing",
      "Computer Vision",
      "Predictive Modeling",
    ],
  },
  {
    id: "genai",
    title: "Generative AI",
    icon: "sparkles",
    skills: [
      "Generative AI",
      "Large Language Models",
      "Retrieval-Augmented Generation",
      "Qwen LLM",
      "Embeddings",
      "Semantic Search",
      "Prompt Engineering",
    ],
  },
  {
    id: "data",
    title: "Data Science & Analytics",
    icon: "chart",
    skills: [
      "Data Analysis",
      "Exploratory Data Analysis",
      "Data Visualization",
      "Statistical Analysis",
      "Data Preprocessing",
      "Predictive Analytics",
    ],
  },
  {
    id: "databases",
    title: "Databases & Knowledge Technologies",
    icon: "database",
    skills: ["Neo4j", "Knowledge Graphs", "SQL", "Graph Databases"],
  },
  {
    id: "automation",
    title: "Automation & Development",
    icon: "workflow",
    skills: ["Power Automate", "Power Apps", "Git", "GitHub", "REST APIs"],
  },
];

/**
 * Hand-picked personal projects (kept separate from auto-imported GitHub repos).
 * Employer / company projects are intentionally NOT listed here.
 *
 * `repoUrl` / `liveUrl` are `null` placeholders — replace with the real URLs when
 * the code is public. Nothing is invented. Employer projects stay high-level.
 */
export const featuredProjects: FeaturedProject[] = [
  {
    id: "nids",
    title: "Network Intrusion Detection System",
    category: "Cybersecurity",
    description:
      "A machine learning-based network intrusion detection project using the NSL-KDD dataset.",
    technologies: ["Python", "Machine Learning", "NSL-KDD", "Classification", "Network Security Analytics"],
    repoUrl: null,
    liveUrl: null,
  },
  {
    id: "customer-segmentation",
    title: "Customer Segmentation and Campaign Analysis",
    category: "Data Science",
    description:
      "A data science project involving customer segmentation, clustering and predictive analytics.",
    technologies: ["Python", "K-Means Clustering", "Random Forest", "Data Analysis", "Machine Learning"],
    repoUrl: null,
    liveUrl: null,
  },
];