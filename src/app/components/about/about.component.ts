import { ChangeDetectionStrategy, Component } from '@angular/core';
import { HIGHLIGHTS, PROFILE } from '../../data/portfolio';
import { IconComponent } from '../../shared/icon.component';
import { RevealDirective } from '../../shared/reveal.directive';
import { TiltDirective } from '../../shared/tilt.directive';

@Component({
  selector: 'app-about',
  imports: [IconComponent, RevealDirective, TiltDirective],
  templateUrl: './about.component.html',
  styleUrl: './about.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AboutComponent {
  protected readonly profile = PROFILE;
  protected readonly highlights = HIGHLIGHTS;
}
