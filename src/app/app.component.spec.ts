import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { AppComponent } from './app.component';
import { routes } from './app.routes';
import { NAV_LINKS, PROFILE, PROJECTS } from './data/portfolio';
import { CaseStudyComponent } from './pages/case-study/case-study.component';
import { HomeComponent } from './pages/home/home.component';
import { buildLevel } from './pages/play/level';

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
