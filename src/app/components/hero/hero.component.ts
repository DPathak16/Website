import { ChangeDetectionStrategy, Component } from '@angular/core';
import { PROFILE, SOCIAL_LINKS, STATS } from '../../data/portfolio';
import { IconComponent } from '../../shared/icon.component';
import { TerminalComponent } from '../terminal/terminal.component';

@Component({
  selector: 'app-hero',
  imports: [IconComponent, TerminalComponent],
  templateUrl: './hero.component.html',
  styleUrl: './hero.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HeroComponent {
  protected readonly profile = PROFILE;
  protected readonly socials = SOCIAL_LINKS;
  protected readonly stats = STATS;
}
