import { ChangeDetectionStrategy, Component, ElementRef, inject, signal, viewChild } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { PROFILE, SOCIAL_LINKS, STATS } from '../../data/portfolio';
import { CountUpDirective } from '../../shared/count-up.directive';
import { IconComponent } from '../../shared/icon.component';
import { SiteActions } from '../../shared/site-actions.service';
import { TypedTextDirective } from '../../shared/typed-text.directive';
import { TerminalComponent } from '../terminal/terminal.component';
import { HeroFieldDirective } from './hero-field.directive';

@Component({
  selector: 'app-hero',
  imports: [CountUpDirective, HeroFieldDirective, IconComponent, TerminalComponent, TypedTextDirective],
  templateUrl: './hero.component.html',
  styleUrls: ['./hero.component.css', './hero-motion.css'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HeroComponent {
  protected readonly profile = PROFILE;
  protected readonly socials = SOCIAL_LINKS;
  protected readonly stats = STATS;
  /** Holds the line's width while the specialties type themselves, so nothing around them moves. */
  protected readonly longestSpecialty = [...PROFILE.specialties].sort((a, b) => b.length - a.length)[0];

  /** On phones the terminal lives in a sheet that slides up; it's created on first open and then kept. */
  private readonly sheet = viewChild<ElementRef<HTMLDialogElement>>('sheet');
  protected readonly sheetUsed = signal(false);

  constructor() {
    // Close the sheet before a terminal command jumps to a section, so the page shows.
    inject(SiteActions)
      .navigating.pipe(takeUntilDestroyed())
      .subscribe(() => this.closeTerminal());
  }

  protected openTerminal(): void {
    this.sheetUsed.set(true);
    this.sheet()?.nativeElement.showModal();
  }

  protected closeTerminal(): void {
    this.sheet()?.nativeElement.close();
  }

  /** A tap on the dimmed backdrop lands on the dialog element itself. */
  protected onSheetClick(event: MouseEvent): void {
    if (event.target === event.currentTarget) this.closeTerminal();
  }
}
