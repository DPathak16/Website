/**
 * All of the site's content lives here, typed, so it renders at build time
 * (prerendered HTML is fully populated for search engines and link previews).
 * Edit this file to update the portfolio.
 */
import { IconName } from '../shared/icon.component';

export interface Profile {
  name: string;
  role: string;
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
  company: string;
  role: string;
  location: string;
  period: string;
  current?: boolean;
  points: string[];
  stack: string[];
  projects?: string[];
}

export interface Project {
  name: string;
  company: string;
  period: string;
  category: string;
  icon: IconName;
  description: string;
  tags: string[];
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

export const PROFILE: Profile = {
  name: 'Daksh Pathak',
  role: 'Full Stack Developer',
  tagline:
    'I build fast, scalable and accessible web applications with Angular, React and Node.js, from the first wireframe to production.',
  location: 'Kitchener, ON, Canada',
  email: 'dakshds2616@gmail.com',
  resumeUrl: '/files/Daksh_Pathak.pdf',
  portrait: '/profiles/daksh-portrait.jpg',
  summary: [
    'I’m a results-driven full stack developer with 4+ years of experience building scalable web applications with Angular (14–19), React, Node.js and GraphQL.',
    'I design intuitive, mobile-first interfaces, integrate RESTful and GraphQL APIs, and keep apps fast through lazy loading and solid state management. I’ve worked in Agile/Scrum teams across Canada and India, and I enjoy mentoring developers and owning high-quality deliverables in fast-paced environments.',
  ],
};

export const SOCIAL_LINKS: SocialLink[] = [
  { label: 'GitHub', url: 'https://github.com/Daksh-thelostauthor', icon: 'github' },
  { label: 'LinkedIn', url: 'https://www.linkedin.com/in/dakshdp/', icon: 'linkedin' },
  { label: 'Email', url: `mailto:${PROFILE.email}`, icon: 'mail' },
];

export const STATS: Stat[] = [
  { value: '4+', label: 'Years building for the web' },
  { value: '8', label: 'Production apps delivered' },
  { value: '3', label: 'Companies, 2 countries' },
  { value: '14–19', label: 'Angular versions shipped' },
];

export const HIGHLIGHTS: Highlight[] = [
  {
    icon: 'layers',
    title: 'Component architecture',
    text: 'Reusable, component-driven apps with lazy loading and clean state management.',
  },
  {
    icon: 'plug',
    title: 'API integration',
    text: 'REST and GraphQL data wired into role-based dashboards and dynamic layouts.',
  },
  {
    icon: 'palette',
    title: 'UI/UX ownership',
    text: 'Mobile-first interfaces, taken from wireframe to high-fidelity design.',
  },
  {
    icon: 'zap',
    title: 'Performance',
    text: 'Fast, responsive experiences that work across Chrome, Firefox and Edge.',
  },
  {
    icon: 'refresh',
    title: 'Agile delivery',
    text: 'Sprint planning, ceremonies and cross-functional collaboration.',
  },
  {
    icon: 'users',
    title: 'Mentoring',
    text: 'Coached junior developers, set Git standards and led code reviews.',
  },
];

export const SERVICES: Service[] = [
  {
    icon: 'layout',
    title: 'Frontend Development',
    text: 'High-performance, accessible interfaces built with Angular, React and TypeScript, backed by design systems and component-driven development.',
    points: ['Angular 14–19 & React', 'Responsive, pixel-perfect UI', 'Design systems & reusable components'],
  },
  {
    icon: 'server',
    title: 'Backend Development',
    text: 'Secure, maintainable backends with Node.js and Express, exposing clean REST and GraphQL APIs that frontends love to consume.',
    points: ['Node.js & Express', 'REST & GraphQL API design', 'MongoDB & MySQL data modeling'],
  },
  {
    icon: 'cloud',
    title: 'Hosting & Deployment',
    text: 'Reliable delivery on AWS, Firebase and Netlify, with version-controlled, automated deployments and production monitoring.',
    points: ['AWS, Firebase & Netlify', 'CI/CD pipelines', 'Monitoring & performance'],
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
    alsoUsed: ['SCSS', 'Angular Material', 'Next.js', 'Moment.js', 'Underscore.js'],
  },
  {
    id: 'backend',
    icon: 'server',
    title: 'Backend & Data',
    skills: [
      { name: 'Node.js', level: 4 },
      { name: 'MongoDB', level: 4 },
      { name: 'MySQL', level: 4 },
      { name: 'Firebase', level: 4 },
      { name: 'RESTful APIs', level: 3 },
      { name: 'GraphQL', level: 3 },
    ],
    alsoUsed: ['Express', 'JSON APIs', '.NET', 'ASP.NET MVC'],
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
    alsoUsed: ['GitLab', 'VS Code', 'Figma', 'AWS'],
  },
];

export const PRACTICES: string[] = [
  'Agile / Scrum',
  'Component reusability',
  'Lazy loading',
  'State management',
  'UI/UX design',
  'Code reviews',
  'Cross-browser compatibility',
  'Mobile-first design',
];

export const EXPERIENCE: Experience[] = [
  {
    company: 'Nova Tech',
    role: 'Angular Developer / Front-End Engineer',
    location: 'Kitchener, ON, Canada',
    period: 'Nov 2023 – Present',
    current: true,
    points: [
      'Spearheaded responsive, scalable Angular applications for internal scheduling and service management platforms.',
      'Designed robust frontend modules with Angular 15+, TypeScript, SCSS and a component-driven architecture.',
      'Led role-based dashboards and dynamic UI layouts powered by REST and GraphQL data.',
      'Contributed to cloud-native development with AWS integration and close backend collaboration.',
      'Supported product iteration through Agile ceremonies and cross-functional planning.',
    ],
    stack: ['Angular 15+', 'TypeScript', 'SCSS', 'REST', 'GraphQL', 'AWS'],
    projects: ['Drive Test Booking System', 'EMS', 'Service Booking Platform'],
  },
  {
    company: 'SRKAY Consulting Group (SCIKEY)',
    role: 'Senior Software Engineer (Frontend)',
    location: 'Surat, India',
    period: 'Jan 2022 – Jul 2023',
    points: [
      'Led the frontend of enterprise Angular applications for HR systems and NGO platforms.',
      'Built reusable, responsive components with Angular 14–15, TypeScript, HTML5 and CSS3.',
      'Owned UI/UX from wireframes to high-fidelity designs, keeping every screen on brand.',
      'Integrated REST APIs for leave management, 360° feedback and recruitment workflows.',
      'Mentored junior developers, enforced Git standards and ran regular code reviews.',
    ],
    stack: ['Angular 14–15', 'TypeScript', 'JavaScript', 'HTML5', 'CSS3', 'REST'],
    projects: ['HCIS', 'SRKKF Portal', 'Sphere', 'HiRest', 'SantokBaa Awards'],
  },
  {
    company: 'Zujo Tech',
    role: 'Junior Frontend Developer',
    location: 'Surat, India',
    period: 'Mar 2019 – Dec 2021',
    points: [
      'Developed and styled responsive UI components with HTML5, CSS3 and JavaScript.',
      'Turned Figma designs and wireframes into cross-browser form layouts.',
      'Worked with QA and design to keep the frontend aligned with UI specifications.',
      'Resolved layout and styling bugs across Chrome, Firefox and Edge.',
    ],
    stack: ['HTML5', 'CSS3', 'JavaScript', 'Figma', 'Photoshop'],
  },
];

export const PROJECTS: Project[] = [
  {
    name: 'Drive Test Booking System',
    company: 'Nova Tech',
    period: '2023 – Now',
    category: 'Booking portal',
    icon: 'calendar',
    description: 'Online booking portal with real-time slot management and a full set of admin tools.',
    tags: ['Angular', 'TypeScript', 'REST'],
  },
  {
    name: 'Service Booking Platform',
    company: 'Nova Tech',
    period: '2023 – Now',
    category: 'Multi-role app',
    icon: 'layout',
    description: 'Multi-role booking application with dedicated user and admin dashboards.',
    tags: ['Angular', 'GraphQL', 'Role-based UI'],
  },
  {
    name: 'EMS',
    company: 'Nova Tech',
    period: '2023 – Now',
    category: 'Enterprise module',
    icon: 'briefcase',
    description: 'Enterprise module to manage employee roles, performance and records.',
    tags: ['Angular', 'TypeScript', 'SCSS'],
  },
  {
    name: 'HCIS',
    company: 'SRKAY Consulting',
    period: '2022 – 2023',
    category: 'HR platform',
    icon: 'users',
    description: 'Full-featured HR platform with leave, survey and performance modules.',
    tags: ['Angular', 'REST APIs', 'Enterprise'],
  },
  {
    name: 'Sphere',
    company: 'SRKAY Consulting',
    period: '2022 – 2023',
    category: '360° feedback',
    icon: 'chart',
    description: '360° employee feedback system with dynamic UI components and chart visualizations.',
    tags: ['Angular', 'Charts', 'Dynamic forms'],
  },
  {
    name: 'HiRest',
    company: 'SRKAY Consulting',
    period: '2022 – 2023',
    category: 'Recruitment',
    icon: 'search',
    description: 'Recruitment platform with job listings, applications and candidate tracking.',
    tags: ['Angular', 'TypeScript', 'REST'],
  },
  {
    name: 'SRKKF Portal',
    company: 'SRKAY Consulting',
    period: '2022 – 2023',
    category: 'NGO website',
    icon: 'heart',
    description: 'Responsive NGO website promoting health and education initiatives.',
    tags: ['Angular', 'Responsive', 'Content'],
  },
  {
    name: 'SantokBaa Awards',
    company: 'SRKAY Consulting',
    period: '2022 – 2023',
    category: 'Multimedia site',
    icon: 'award',
    description: 'Multimedia site honoring global humanitarian leaders, with rich content and branding.',
    tags: ['Angular', 'Branding', 'Media'],
  },
  {
    name: 'This portfolio',
    company: 'Personal',
    period: '2025 – Now',
    category: 'Personal site',
    icon: 'code',
    description:
      'The site you’re on: Angular 19 with build-time prerendering, signals, a hand-built design system, and light and dark themes.',
    tags: ['Angular 19', 'SSR', 'Signals'],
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
    field: 'Computer Science and Engineering',
    institution: 'Gujarat Technological University',
    location: 'Surat, Gujarat, India',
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
