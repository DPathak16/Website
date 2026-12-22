import { ChangeDetectionStrategy, Component, OnDestroy, signal } from '@angular/core';
import { PROFILE, SOCIAL_LINKS } from '../../data/portfolio';
import { IconComponent } from '../../shared/icon.component';
import { RevealDirective } from '../../shared/reveal.directive';
import { ContactFormComponent } from '../contact-form/contact-form.component';

@Component({
  selector: 'app-contact',
  imports: [IconComponent, RevealDirective, ContactFormComponent],
  templateUrl: './contact.component.html',
  styleUrl: './contact.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ContactComponent implements OnDestroy {
  protected readonly profile = PROFILE;
  protected readonly links = SOCIAL_LINKS.filter((link) => link.icon !== 'mail');
  protected readonly copied = signal(false);

  private resetTimer?: ReturnType<typeof setTimeout>;

  protected async copyEmail(): Promise<void> {
    try {
      await navigator.clipboard.writeText(this.profile.email);
      this.copied.set(true);
      clearTimeout(this.resetTimer);
      this.resetTimer = setTimeout(() => this.copied.set(false), 2000);
    } catch {
      // Clipboard access can be blocked; the mailto button still works.
    }
  }

  ngOnDestroy(): void {
    clearTimeout(this.resetTimer);
  }
}
