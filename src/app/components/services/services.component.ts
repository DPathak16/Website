import { ChangeDetectionStrategy, Component } from '@angular/core';
import { SERVICES } from '../../data/portfolio';
import { IconComponent } from '../../shared/icon.component';
import { RevealDirective } from '../../shared/reveal.directive';
import { TiltDirective } from '../../shared/tilt.directive';

@Component({
  selector: 'app-services',
  imports: [IconComponent, RevealDirective, TiltDirective],
  templateUrl: './services.component.html',
  styleUrl: './services.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ServicesComponent {
  protected readonly services = SERVICES;
}
