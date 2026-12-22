/**
 * All of the site's content lives here, typed, so it renders at build time
 * (prerendered HTML is fully populated for search engines and link previews).
 * Edit this file to update the portfolio.
 */
import { IconName } from '../shared/icon.component';

export interface Profile {
  name: string;
  role: string;
  /** Typed out in turn next to the role in the hero. The first is the one that stays. */
  specialties: string[];
  tagline: string;
  location: string;
  email: string;
  resumeUrl: string;
  portrait: string;
  summary: string[];
}

export interface SocialLink {
  label: string;
  url: string;
  icon: IconName;
}

export interface Stat {
  value: string;
  label: string;
}

export interface Highlight {
  icon: IconName;
  title: string;
  text: string;
}

export interface Service {
  icon: IconName;
  title: string;
  text: string;
  points: string[];
}

/** 3 = Proficient, 4 = Advanced, 5 = Expert */
export type SkillLevel = 3 | 4 | 5;

export interface Skill {
  name: string;
  level: SkillLevel;
}

export interface SkillGroup {
  id: string;
  icon: IconName;
  title: string;
  skills: Skill[];
  alsoUsed?: string[];
}

export interface Experience {
  /** Used for in-page anchors (#job-<id>). */
  id: string;
  company: string;
  role: string;
  location: string;
  period: string;
  current?: boolean;
  points: string[];
  stack: string[];
  projects?: string[];
  /** Skill names (as in SKILL_GROUPS) this role used; drives the skill explorer. */
  uses: string[];
}

export interface Project {
  /** Used for in-page anchors (#project-<id>). */
  id: string;
  name: string;
  company: string;
  period: string;
  category: string;
  icon: IconName;
  description: string;
  tags: string[];
  /** Skill names (as in SKILL_GROUPS) this project used; drives the skill explorer. */
  uses: string[];

  // ---- Case study page (/projects/<id>) ----------------------------------
  /** Id of the job (in EXPERIENCE) this was built in. */
  job?: string;
  /** What I built: the main list on the case study page. */
  built: string[];
  /**
   * Measurable results, such as "Cut booking time from 5 minutes to 2". The Results section only
   * appears once this has entries, so leave it out rather than guess.
   */
  outcomes?: string[];
  /** Screenshots, served from public/ (for example /projects/ems-dashboard.png). */
  screenshots?: { src: string; alt: string }[];
  /** Public links, such as a live site or source code. */
  links?: { label: string; url: string }[];
}

export interface Education {
  credential: string;
  field: string;
  institution: string;
  location: string;
  period: string;
  description: string;
  courses: string[];
}

/** Where the site is published. Used for canonical URLs, link previews and the sitemap. */
export const SITE = {
  url: 'https://dakshpathak.vercel.app',
  name: 'Daksh Pathak',
  title: 'Daksh Pathak · Software Engineer',
  description:
    'Daksh Pathak is a software engineer in Kitchener, Ontario with 5+ years of experience building enterprise web applications with TypeScript, Angular and React.',
  /** Source code of this site. */
  repo: 'https://github.com/DPathak16/Website',
};

/**
 * The contact form sends messages through Web3Forms (https://web3forms.com), a free form-to-email service.
 * To turn it on: sign up there with the inbox you want messages delivered to, then paste the access key
 * it gives you below. The key is designed to sit in public page code. Until a key is set, the form opens
 * the visitor's email app with their message filled in instead.
 */
export const CONTACT_FORM = {
  endpoint: 'https://api.web3forms.com/submit',
  accessKey: '',
};

export const PROFILE: Profile = {
  name: 'Daksh Pathak',
  role: 'Software Engineer',
  specialties: ['Angular specialist', 'TypeScript developer', 'React developer'],
  tagline:
    'I build fast, secure and accessible web applications with TypeScript, Angular and React, from the first wireframe to production release.',
  location: 'Kitchener, ON, Canada',
  email: 'dakshds2616@gmail.com',
  resumeUrl: '/files/Daksh_Pathak_Resume.pdf',
  portrait: '/profiles/daksh-headshot.jpg',
  summary: [
    'I’m a software engineer with 5+ years of experience delivering enterprise web applications, data-driven dashboards and business workflows with TypeScript, Angular, React and Next.js.',
    'I own frontend features from implementation through production release, including unit and integration testing, troubleshooting and post-release fixes. I integrate REST and GraphQL APIs, build secure and accessible interfaces, and independently migrated two large Angular applications from version 13 to 15.',
  ],
};

export const SOCIAL_LINKS: SocialLink[] = [
  { label: 'GitHub', url: 'https://github.com/Daksh-thelostauthor', icon: 'github' },
  { label: 'LinkedIn', url: 'https://www.linkedin.com/in/dakshdp/', icon: 'linkedin' },
  { label: 'Email', url: `mailto:${PROFILE.email}`, icon: 'mail' },
];

export const STATS: Stat[] = [
  { value: '5+', label: 'Years building for the web' },
  { value: '8', label: 'Production apps delivered' },
  { value: '3', label: 'Companies, 2 countries' },
  { value: '14–19', label: 'Angular versions shipped' },
];

export const HIGHLIGHTS: Highlight[] = [
  {
    icon: 'layers',
    title: 'Component architecture',
    text: 'Reusable Angular and TypeScript components with NgRx, RxJS, Signals and lazy-loaded routes.',
  },
  {
    icon: 'plug',
    title: 'API integration',
    text: 'REST and GraphQL data wired into role-based dashboards, forms and booking workflows.',
  },
  {
    icon: 'shield',
    title: 'Secure access',
    text: 'JWT, OAuth 2.0 and role-based access, enforced with route guards and HTTP interceptors.',
  },
  {
    icon: 'zap',
    title: 'Performance & accessibility',
    text: 'Code splitting and lazy loading, plus semantic HTML, ARIA and keyboard navigation.',
  },
  {
    icon: 'check',
    title: 'Testing & releases',
    text: 'Unit and integration tests with Jasmine, Karma and Jest, and ownership through production release.',
  },
  {
    icon: 'refresh',
    title: 'Angular upgrades',
    text: 'Independently migrated two large Angular applications from version 13 to 15.',
  },
];

export const SERVICES: Service[] = [
  {
    icon: 'layout',
    title: 'Frontend Development',
    text: 'High-performance interfaces in Angular, React and Next.js with TypeScript, built from reusable components with clean state management.',
    points: ['Angular 14–19, React & Next.js', 'NgRx, RxJS & Signals', 'Reusable component design'],
  },
  {
    icon: 'plug',
    title: 'API Integration & Security',
    text: 'REST and GraphQL data wired into dashboards, forms and workflows, with secure sign-in and role-based access to sensitive information.',
    points: ['REST & GraphQL integration', 'JWT, OAuth 2.0 & role-based access', 'Route guards & HTTP interceptors'],
  },
  {
    icon: 'zap',
    title: 'Quality & Performance',
    text: 'Fast, accessible and well-tested releases, from lazy-loaded routes to automated tests and post-release fixes.',
    points: ['Jasmine, Karma & Jest', 'Lazy loading & code splitting', 'WCAG, semantic HTML & ARIA'],
  },
];

export const SKILL_GROUPS: SkillGroup[] = [
  {
    id: 'frontend',
    icon: 'layout',
    title: 'Frontend',
    skills: [
      { name: 'Angular', level: 5 },
      { name: 'HTML5', level: 5 },
      { name: 'CSS3', level: 5 },
      { name: 'TypeScript', level: 4 },
      { name: 'JavaScript (ES6+)', level: 4 },
      { name: 'React', level: 4 },
      { name: 'Bootstrap', level: 4 },
      { name: 'PrimeNG', level: 3 },
    ],
    alsoUsed: ['Next.js', 'RxJS', 'NgRx', 'Signals', 'Reactive Forms', 'SCSS', 'Tailwind CSS', 'Angular Material'],
  },
  {
    id: 'integration',
    icon: 'plug',
    title: 'APIs, Security & Testing',
    skills: [
      { name: 'RESTful APIs', level: 3 },
      { name: 'GraphQL', level: 3 },
    ],
    alsoUsed: [
      'JSON',
      'JWT',
      'OAuth 2.0',
      'Role-based access',
      'Jasmine',
      'Karma',
      'Jest',
      'WCAG & ARIA',
      'Node.js',
      'Express.js',
      'MongoDB',
      'SQL & PostgreSQL',
    ],
  },
  {
    id: 'tools',
    icon: 'wrench',
    title: 'Tools & Workflow',
    skills: [
      { name: 'Git & GitHub', level: 5 },
      { name: 'Postman', level: 4 },
      { name: 'Chrome DevTools', level: 4 },
      { name: 'npm', level: 4 },
      { name: 'Yarn', level: 3 },
      { name: 'Bitbucket', level: 3 },
      { name: 'JIRA', level: 3 },
    ],
    alsoUsed: ['GitLab', 'Azure DevOps', 'CI/CD', 'AWS', 'Azure', 'Docker', 'Kubernetes', 'GitHub Copilot', 'ChatGPT', 'Claude'],
  },
];

export const PRACTICES: string[] = [
  'Agile / Scrum',
  'Code reviews & mentoring',
  'Unit & integration testing',
  'Lazy loading & code splitting',
  'Accessibility (WCAG)',
  'Cross-browser compatibility',
  'Production releases',
  'AI-assisted development',
];

export const EXPERIENCE: Experience[] = [
  {
    id: 'nova-tech',
    company: 'Nova Tech',
    role: 'Senior Software Engineer (Frontend / Full-Stack)',
    location: 'Kitchener, ON, Canada',
    period: 'Nov 2023 – Present',
    current: true,
    points: [
      'Turn requirements, wireframes and UI/UX designs into reusable Angular and TypeScript components and interactive forms for enterprise management, service booking and scheduling apps.',
      'Integrate REST and GraphQL APIs, using RxJS, NgRx and Reactive Forms for asynchronous data, application state and validated data entry.',
      'Implement secure authentication and authorization with JWT, OAuth 2.0, role-based access, route guards and HTTP interceptors.',
      'Optimize performance with lazy-loaded routes and code splitting, and build accessible interfaces with semantic HTML, ARIA and keyboard navigation.',
      'Own features from implementation and testing through production release; review pull requests and mentor junior developers.',
    ],
    stack: ['Angular', 'TypeScript', 'RxJS', 'NgRx', 'GraphQL', 'REST', 'JWT / OAuth 2.0'],
    uses: ['Angular', 'TypeScript', 'RESTful APIs', 'GraphQL'],
    projects: ['Enterprise Management System', 'Drive Test Booking System', 'Service Booking Platform'],
  },
  {
    id: 'srkay',
    company: 'SRKAY Consulting Group',
    role: 'Senior Software Engineer (Frontend)',
    location: 'Surat, India',
    period: 'Jan 2022 – Jul 2023',
    points: [
      'Developed and maintained enterprise Angular and TypeScript applications for HR and recruitment teams, integrating REST APIs with reusable components and data-entry workflows.',
      'Turned designs into responsive, accessible interfaces and verified them on desktop and mobile across Chrome, Firefox, Safari and Edge.',
      'Wrote automated unit tests with Jasmine, Karma and Jest, and worked with QA, backend developers and designers to validate fixes and improve release quality.',
      'Sped up rendering and feature loading with lazy loading, resolved frontend and API defects, and reviewed pull requests in Agile delivery.',
    ],
    stack: ['Angular', 'TypeScript', 'REST', 'Jasmine', 'Karma', 'Jest'],
    uses: ['Angular', 'TypeScript', 'JavaScript (ES6+)', 'HTML5', 'CSS3', 'RESTful APIs', 'Git & GitHub'],
    projects: ['SRK Knowledge Foundation', 'Sphere', 'HCIS', 'HiRest', 'SantokBaa Awards'],
  },
  {
    id: 'zujo-tech',
    company: 'Zujo Tech',
    role: 'Junior Frontend Developer',
    location: 'Surat, India',
    period: 'Mar 2019 – Dec 2021',
    points: [
      'Built responsive web interfaces with JavaScript, HTML5 and CSS3, and contributed to Angular components and REST API integrations.',
      'Investigated UI defects and improved accessibility and cross-browser compatibility, keeping layouts consistent across screen sizes.',
      'Worked with teammates to implement, test and maintain production features.',
    ],
    stack: ['JavaScript', 'HTML5', 'CSS3', 'Angular', 'REST'],
    uses: ['HTML5', 'CSS3', 'JavaScript (ES6+)', 'Angular', 'RESTful APIs', 'Chrome DevTools'],
  },
];

export const PROJECTS: Project[] = [
  {
    id: 'ems',
    name: 'Enterprise Management System',
    company: 'Nova Tech',
    period: '2023 – Now',
    category: 'Enterprise dashboards',
    icon: 'briefcase',
    description:
      'Secure, role-based dashboards for employee and business data, with GraphQL services presenting SQL-backed information for enterprise reporting.',
    tags: ['Angular', 'GraphQL', 'Role-based access'],
    uses: ['Angular', 'TypeScript', 'GraphQL'],
    job: 'nova-tech',
    built: [
      'Secure, role-based dashboards for employee and business data.',
      'GraphQL services that present SQL-backed information in the interface.',
      'Views that support enterprise reporting.',
    ],
  },
  {
    id: 'drive-test',
    name: 'Drive Test Booking System',
    company: 'Nova Tech',
    period: '2023 – Now',
    category: 'Booking portal',
    icon: 'calendar',
    description:
      'Appointment booking and scheduling with real-time slot availability, responsive booking screens, secure sign-in and backend integration.',
    tags: ['Angular', 'TypeScript', 'REST'],
    uses: ['Angular', 'TypeScript', 'RESTful APIs'],
    job: 'nova-tech',
    built: [
      'Appointment booking and scheduling workflows.',
      'Real-time slot availability while people book.',
      'Responsive booking interfaces for desktop and mobile.',
      'Secure sign-in and integration with the backend services.',
    ],
  },
  {
    id: 'service-booking',
    name: 'Service Booking Platform',
    company: 'Nova Tech',
    period: '2023 – Now',
    category: 'Multi-role app',
    icon: 'layout',
    description:
      'Customer-facing and admin interfaces for a multi-role service booking platform, built from reusable components and role-specific workflows.',
    tags: ['Angular', 'TypeScript', 'Role-based UI'],
    uses: ['Angular', 'TypeScript'],
    job: 'nova-tech',
    built: [
      'Customer-facing interfaces for booking services.',
      'Administrative interfaces for the people running the platform.',
      'Role-specific workflows for each type of user.',
      'A shared set of reusable components behind both sides.',
    ],
  },
  {
    id: 'srkkf',
    name: 'SRK Knowledge Foundation',
    company: 'SRKAY Consulting',
    period: '2022 – 2023',
    category: 'Nonprofit website',
    icon: 'heart',
    description:
      'Responsive, content-rich public website for the foundation’s nonprofit health and education initiatives, built to be accessible.',
    tags: ['Angular', 'Responsive', 'Accessibility'],
    uses: ['Angular', 'HTML5', 'CSS3'],
    job: 'srkay',
    built: [
      'A responsive, content-rich public website for the foundation.',
      'Pages presenting its nonprofit health and education initiatives.',
      'Accessible interfaces that communicate its mission and programs.',
    ],
  },
  {
    id: 'sphere',
    name: 'Sphere',
    company: 'SRKAY Consulting',
    period: '2022 – 2023',
    category: '360° feedback',
    icon: 'chart',
    description: 'Interactive employee feedback dashboards and data visualizations for feedback collection and reporting.',
    tags: ['Angular', 'Dashboards', 'Charts'],
    uses: ['Angular', 'TypeScript'],
    job: 'srkay',
    built: [
      'Interactive employee feedback dashboards.',
      'Data visualizations for feedback reporting.',
      'Screens that support the feedback collection workflow.',
    ],
  },
  {
    id: 'hcis',
    name: 'HCIS',
    company: 'SRKAY Consulting',
    period: '2022 – 2023',
    category: 'HR platform',
    icon: 'users',
    description: 'HR modules for leave tracking, performance reviews and employee surveys, built from reusable components.',
    tags: ['Angular', 'REST APIs', 'Enterprise'],
    uses: ['Angular', 'TypeScript', 'RESTful APIs'],
    job: 'srkay',
    built: [
      'HR modules for leave tracking, performance reviews and employee surveys.',
      'Reusable components shared across the modules.',
      'REST API integration for each module’s data.',
    ],
  },
  {
    id: 'hirest',
    name: 'HiRest',
    company: 'SRKAY Consulting',
    period: '2022 – 2023',
    category: 'Recruitment',
    icon: 'search',
    description: 'Candidate tracking and recruitment screens connected to SQL-backed data through REST APIs.',
    tags: ['Angular', 'TypeScript', 'REST'],
    uses: ['Angular', 'TypeScript', 'RESTful APIs'],
    job: 'srkay',
    built: [
      'Candidate tracking screens for recruiters.',
      'Recruitment screens supporting human resources workflows.',
      'REST API integration with SQL-backed data.',
    ],
  },
  {
    id: 'santokbaa',
    name: 'SantokBaa Awards',
    company: 'SRKAY Consulting',
    period: '2022 – 2023',
    category: 'Multimedia site',
    icon: 'award',
    description: 'Multimedia site honoring global humanitarian leaders, with rich content and branding.',
    tags: ['Angular', 'Branding', 'Media'],
    uses: ['Angular'],
    job: 'srkay',
    built: [
      'A multimedia site honoring global humanitarian leaders.',
      'Rich content presented with consistent branding.',
    ],
  },
  {
    id: 'portfolio',
    name: 'This portfolio',
    company: 'Personal',
    period: '2025 – Now',
    category: 'Personal site',
    icon: 'code',
    description:
      'The site you’re on: Angular 19 with build-time prerendering, signals, a hand-built design system, and light and dark themes.',
    tags: ['Angular 19', 'SSR', 'Signals'],
    uses: ['Angular', 'TypeScript', 'HTML5', 'CSS3', 'Git & GitHub', 'npm'],
    built: [
      'Prerendered at build time with Angular 19 and hydrated in the browser, so pages load fast and search engines see every word.',
      'A small design system of CSS tokens, with dark and light themes.',
      'An interactive terminal, a ⌘K command menu and a skill explorer that shows where I used each skill.',
      'An app-style layout on phones, with a bottom tab bar and swipeable cards.',
      'A playable career game and a case study page, like this one, for every project.',
    ],
    links: [
      { label: 'Live site', url: SITE.url },
      { label: 'Source code', url: SITE.repo },
    ],
  },
];

export const EDUCATION: Education[] = [
  {
    credential: 'Graduate Certificate',
    field: 'Web Development',
    institution: 'Conestoga College',
    location: 'Kitchener, ON, Canada',
    period: 'Sep 2023 – Apr 2025',
    description:
      'Post-graduate program in modern web technologies, frontend and backend development, and delivering software projects with industry-standard tools.',
    courses: [
      'Advanced JavaScript',
      'Full Stack Web Development',
      'Database Design',
      'Agile Methodologies',
      'Web Security & Testing',
    ],
  },
  {
    credential: 'Bachelor of Engineering',
    field: 'Computer Engineering',
    institution: 'Gujarat Technological University',
    location: 'Surat, India',
    period: 'Apr 2018 – May 2022',
    description:
      'Four-year program covering the foundations of computer science: software development, algorithms, operating systems and networking.',
    courses: [
      'Data Structures & Algorithms',
      'Operating Systems',
      'Computer Networks',
      'Database Management Systems',
      'Software Engineering',
    ],
  },
];

export const NAV_LINKS = [
  { id: 'about', label: 'About' },
  { id: 'skills', label: 'Skills' },
  { id: 'experience', label: 'Experience' },
  { id: 'projects', label: 'Projects' },
  { id: 'education', label: 'Education' },
  { id: 'contact', label: 'Contact' },
] as const;
