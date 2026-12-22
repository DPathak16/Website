import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { AppComponent } from './app.component';
import { routes } from './app.routes';
import { NAV_LINKS, PROFILE, PROJECTS } from './data/portfolio';
import { CaseStudyComponent } from './pages/case-study/case-study.component';
import { HomeComponent } from './pages/home/home.component';
import { CareerGame, type Palette } from './pages/play/career-game';
import { clearSavedGame, readSavedGame, writeSavedGame } from './pages/play/game-save';
import { buildLevel } from './pages/play/level';
import { countText } from './shared/count-up.directive';

describe('AppComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AppComponent],
      providers: [provideRouter(routes)],
    }).compileComponents();
  });

  it('should create the app', () => {
    const fixture = TestBed.createComponent(AppComponent);
    expect(fixture.componentInstance).toBeTruthy();
  });
});

describe('HomeComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HomeComponent],
      providers: [provideRouter(routes)],
    }).compileComponents();
  });

  it('should render the name in the hero heading', () => {
    const fixture = TestBed.createComponent(HomeComponent);
    fixture.detectChanges();
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('h1')?.textContent).toContain(PROFILE.name);
  });

  it('should render a section for every navigation link', () => {
    const fixture = TestBed.createComponent(HomeComponent);
    fixture.detectChanges();
    const compiled = fixture.nativeElement as HTMLElement;
    for (const link of NAV_LINKS) {
      expect(compiled.querySelector(`section#${link.id}`)).withContext(link.id).not.toBeNull();
    }
  });

  it('should link every project card to its case study', () => {
    const fixture = TestBed.createComponent(HomeComponent);
    fixture.detectChanges();
    const links = [...(fixture.nativeElement as HTMLElement).querySelectorAll<HTMLAnchorElement>('.case-link')];
    expect(links.map((a) => a.getAttribute('href'))).toEqual(PROJECTS.map((p) => `/projects/${p.id}`));
  });
});

describe('CaseStudyComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CaseStudyComponent],
      providers: [provideRouter(routes)],
    }).compileComponents();
  });

  it('should render the project named by the route', () => {
    const fixture = TestBed.createComponent(CaseStudyComponent);
    fixture.componentRef.setInput('id', 'hcis');
    fixture.detectChanges();
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('h1')?.textContent).toBe('HCIS');
    expect(compiled.querySelectorAll('.built li').length).toBe(PROJECTS.find((p) => p.id === 'hcis')!.built.length);
  });

  it('should say so when the project does not exist', () => {
    const fixture = TestBed.createComponent(CaseStudyComponent);
    fixture.componentRef.setInput('id', 'nope');
    fixture.detectChanges();
    expect((fixture.nativeElement as HTMLElement).querySelector('h1')?.textContent).toContain('doesn’t exist');
  });
});

describe('Career Quest level', () => {
  it('should have a screen for every project', () => {
    const ids = buildLevel().kiosks.map((k) => k.id);
    expect([...ids].sort()).toEqual(PROJECTS.map((p) => p.id).sort());
  });
});

describe('Career Quest saves', () => {
  const palette = new Proxy({}, { get: () => '#888888' }) as Palette;
  const events = { zone() {}, collect() {}, bug() {}, near() {}, finish() {} };
  const newGame = () => new CareerGame(document.createElement('canvas'), buildLevel(), events, palette, false);

  afterEach(() => clearSavedGame());

  it('should put the player back where they were', () => {
    const game = newGame();
    const save = game.snapshot();
    save.x = 1590;
    save.taken[0] = true;
    save.fixed[1] = true;
    save.kiosks = ['srkkf'];

    const again = newGame();
    expect(again.restore(save)).toBeTrue();
    expect(again.snapshot().x).toBe(1590);
    expect(again.stats.skills).toBe(1);
    expect(again.stats.bugs).toBe(1);
    expect(again.snapshot().kiosks).toEqual(['srkkf']);
  });

  it('should ignore a save that does not fit the level', () => {
    const game = newGame();
    const save = { ...game.snapshot(), taken: [true] };
    expect(game.restore(save)).toBeFalse();
    expect(game.stats.skills).toBe(0);
  });

  it('should keep the save for the visit and ignore broken ones', () => {
    const game = newGame();
    writeSavedGame({ game: game.snapshot(), playedMs: 1234 });
    expect(readSavedGame()?.playedMs).toBe(1234);
    sessionStorage.setItem('career-quest', '{not json');
    expect(readSavedGame()).toBeNull();
  });
});

describe('Count-up numbers', () => {
  it('should count from zero, keeping the text around the number', () => {
    expect(countText('5+', 0)).toBe('0+');
    expect(countText('5+', 0.5)).toBe('3+');
    expect(countText('5+', 1)).toBe('5+');
  });

  it('should count a range from its first number, and leave plain text alone', () => {
    expect(countText('14–19', 0)).toBe('14–14');
    expect(countText('14–19', 1)).toBe('14–19');
    expect(countText('Angular', 0.5)).toBe('Angular');
  });
});
