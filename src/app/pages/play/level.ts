/**
 * The Career Quest level: one stretch of ground per chapter of my career, built from the same
 * data as the rest of the site. Units are game units; the view is always VIEW_H units tall.
 */
import { EDUCATION, EXPERIENCE, PROJECTS } from '../../data/portfolio';

export const VIEW_H = 270;
export const GROUND = 228;

export interface Zone {
  id: string;
  /** Where the chapter's signpost stands. */
  x: number;
  years: string;
  /** Short name on the signpost and in the HUD. */
  name: string;
  /** The milestone card shown the first time you reach it. */
  title: string;
  org: string;
  text: string;
}

export interface Platform {
  x: number;
  y: number;
  w: number;
}

export interface TokenSpec {
  x: number;
  y: number;
  label: string;
}

export interface BugSpec {
  minX: number;
  maxX: number;
  /** Surface the bug walks on. */
  y: number;
}

export interface KioskSpec {
  x: number;
  id: string;
}

export interface Hint {
  x: number;
  y: number;
  keys: string;
  touch: string;
}

export interface Level {
  width: number;
  zones: Zone[];
  platforms: Platform[];
  tokens: TokenSpec[];
  bugs: BugSpec[];
  kiosks: KioskSpec[];
  hints: Hint[];
  /** Left edge of the finish gate. */
  finishX: number;
}

const job = (id: string) => EXPERIENCE.find((j) => j.id === id)!;
const degree = EDUCATION.find((e) => e.credential.startsWith('Bachelor'))!;
const certificate = EDUCATION.find((e) => e.credential.startsWith('Graduate'))!;
const years = (period: string) => period.replace(/[A-Z][a-z]{2} /g, '').replace(' – ', '–');

export function buildLevel(): Level {
  const zones: Zone[] = [];
  const platforms: Platform[] = [];
  const tokens: TokenSpec[] = [];
  const bugs: BugSpec[] = [];
  const kiosks: KioskSpec[] = [];
  const hints: Hint[] = [];

  const plat = (x: number, y: number, w: number) => platforms.push({ x, y, w });
  const token = (x: number, y: number, label: string) => tokens.push({ x, y, label });
  const bug = (minX: number, maxX: number, y = GROUND) => bugs.push({ minX, maxX, y });
  const kiosk = (x: number, id: string) => {
    if (PROJECTS.some((p) => p.id === id)) kiosks.push({ x, id });
  };

  // ---- 2018: university ----------------------------------------------------
  let x0 = 0;
  zones.push({
    id: 'gtu',
    x: x0 + 70,
    years: years(degree.period),
    name: 'University',
    title: `${degree.credential}, ${degree.field}`,
    org: degree.institution,
    text: 'Where it started: software development, algorithms, operating systems and networking.',
  });
  hints.push({ x: x0 + 250, y: 120, keys: '← →  or  A D  to move', touch: 'Hold ◀ ▶ to move' });
  hints.push({ x: x0 + 470, y: 92, keys: '↑  W  or  Space  to jump', touch: 'Tap Jump to jump' });
  token(x0 + 330, 210, 'HTML5');
  plat(x0 + 420, 182, 100);
  token(x0 + 470, 160, 'CSS3');

  // ---- 2019–2021: Zujo Tech ------------------------------------------------
  x0 = 620;
  const zujo = job('zujo-tech');
  zones.push({
    id: zujo.id,
    x: x0 + 40,
    years: years(zujo.period),
    name: zujo.company,
    title: zujo.role,
    org: `${zujo.company} · ${zujo.location}`,
    text: zujo.points[0],
  });
  hints.push({ x: x0 + 330, y: 120, keys: 'Jump on bugs to fix them', touch: 'Jump on bugs to fix them' });
  plat(x0 + 200, 176, 110);
  token(x0 + 255, 152, 'JavaScript');
  bug(x0 + 330, x0 + 520);
  plat(x0 + 380, 134, 90);
  token(x0 + 425, 110, 'REST');
  plat(x0 + 560, 176, 130);
  bug(x0 + 565, x0 + 685, 176);
  token(x0 + 625, 152, 'DevTools');

  // ---- 2022–2023: SRKAY Consulting -----------------------------------------
  x0 = 1400;
  const srkay = job('srkay');
  zones.push({
    id: srkay.id,
    x: x0 + 40,
    years: years(srkay.period),
    name: 'SRKAY Consulting',
    title: srkay.role,
    org: `${srkay.company} · ${srkay.location}`,
    text: srkay.points[0],
  });
  hints.push({ x: x0 + 230, y: 120, keys: 'Stand at a screen and press  ↓  or  E', touch: 'Stand at a screen and tap Open' });
  kiosk(x0 + 200, 'srkkf');
  plat(x0 + 290, 170, 100);
  token(x0 + 340, 146, 'Angular');
  bug(x0 + 300, x0 + 450);
  plat(x0 + 430, 126, 90);
  token(x0 + 475, 102, 'TypeScript');
  kiosk(x0 + 500, 'sphere');
  plat(x0 + 590, 166, 110);
  bug(x0 + 592, x0 + 698, 166);
  token(x0 + 645, 142, 'Jasmine');
  kiosk(x0 + 790, 'hcis');
  plat(x0 + 870, 172, 90);
  token(x0 + 915, 148, 'Jest');
  plat(x0 + 1000, 130, 100);
  token(x0 + 1050, 106, 'Git');
  bug(x0 + 900, x0 + 1060);
  kiosk(x0 + 1080, 'hirest');
  kiosk(x0 + 1290, 'santokbaa');

  // ---- 2023: Kitchener, Canada ---------------------------------------------
  x0 = 2800;
  zones.push({
    id: 'conestoga',
    x: x0 + 40,
    years: years(certificate.period),
    name: 'Kitchener, Canada',
    title: `${certificate.credential}, ${certificate.field}`,
    org: `${certificate.institution} · ${certificate.location}`,
    text: certificate.description,
  });
  plat(x0 + 190, 168, 90);
  token(x0 + 235, 144, 'SQL');
  plat(x0 + 320, 124, 80);
  token(x0 + 360, 100, 'Agile');

  // ---- 2023–now: Nova Tech -------------------------------------------------
  x0 = 3260;
  const nova = job('nova-tech');
  zones.push({
    id: nova.id,
    x: x0 + 40,
    years: years(nova.period),
    name: nova.company,
    title: nova.role,
    org: `${nova.company} · ${nova.location}`,
    text: nova.points[0],
  });
  kiosk(x0 + 210, 'ems');
  plat(x0 + 300, 170, 100);
  token(x0 + 350, 146, 'RxJS');
  bug(x0 + 310, x0 + 490);
  plat(x0 + 440, 126, 90);
  token(x0 + 485, 102, 'NgRx');
  kiosk(x0 + 540, 'drive-test');
  plat(x0 + 640, 166, 110);
  bug(x0 + 642, x0 + 748, 166);
  token(x0 + 695, 142, 'GraphQL');
  plat(x0 + 780, 122, 80);
  token(x0 + 820, 98, 'JWT');
  kiosk(x0 + 870, 'service-booking');
  plat(x0 + 950, 168, 100);
  token(x0 + 1000, 144, 'Signals');
  bug(x0 + 900, x0 + 1080);

  // ---- Today ---------------------------------------------------------------
  x0 = 4400;
  zones.push({
    id: 'today',
    x: x0 + 40,
    years: 'Today',
    name: 'What’s next',
    title: 'Thanks for playing!',
    org: 'Daksh Pathak · Software Engineer',
    text: 'Grab the last skills, then walk through the gate at the end to see your results.',
  });
  token(x0 + 160, 210, 'React');
  plat(x0 + 210, 172, 90);
  token(x0 + 255, 148, 'Next.js');
  kiosk(x0 + 330, 'portfolio');

  return {
    width: x0 + 560,
    zones,
    platforms,
    tokens,
    bugs,
    kiosks,
    hints,
    finishX: x0 + 450,
  };
}
