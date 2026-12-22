import { ChangeDetectionStrategy, Component, ElementRef, signal, viewChild } from '@angular/core';
import { CONTACT_FORM, PROFILE } from '../../data/portfolio';
import { IconComponent } from '../../shared/icon.component';

type Field = 'name' | 'email' | 'message';
type Status = 'idle' | 'sending' | 'sent' | 'mailto' | 'error';

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/** Contact form that emails me through Web3Forms, or opens the visitor's email app if no key is set. */
@Component({
  selector: 'app-contact-form',
  imports: [IconComponent],
  templateUrl: './contact-form.component.html',
  styleUrl: './contact-form.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ContactFormComponent {
  private readonly form = viewChild.required<ElementRef<HTMLFormElement>>('form');

  protected readonly email = PROFILE.email;
  protected readonly status = signal<Status>('idle');
  protected readonly errors = signal<Partial<Record<Field, string>>>({});
  protected readonly firstName = signal('');

  protected async submit(event: SubmitEvent): Promise<void> {
    event.preventDefault();
    if (this.status() === 'sending') return;
    const form = this.form().nativeElement;
    const data = new FormData(form);
    const value = (field: Field) => String(data.get(field) ?? '').trim();
    const name = value('name');
    const email = value('email');
    const message = value('message');

    const errors: Partial<Record<Field, string>> = {};
    if (name.length < 2) errors.name = 'Please enter your name.';
    if (!EMAIL.test(email)) errors.email = 'Please enter a valid email address, like you@company.com.';
    if (message.length < 10) errors.message = 'Please write a little more (at least 10 characters).';
    this.errors.set(errors);
    const firstInvalid = (['name', 'email', 'message'] as Field[]).find((f) => errors[f]);
    if (firstInvalid) {
      form.querySelector<HTMLElement>(`[name="${firstInvalid}"]`)?.focus();
      return;
    }

    this.firstName.set(name.split(/\s+/)[0]);

    // Bots fill in the hidden field; people never see it. Pretend it worked.
    if (data.get('botcheck')) {
      this.status.set('sent');
      return;
    }

    if (!CONTACT_FORM.accessKey) {
      const subject = `Hello from ${name} (via your portfolio)`;
      const body = `${message}\n\n— ${name}\n${email}`;
      window.location.href = `mailto:${this.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
      this.status.set('mailto');
      return;
    }

    this.status.set('sending');
    const payload = new FormData();
    payload.set('access_key', CONTACT_FORM.accessKey);
    payload.set('subject', `New message from ${name} via your portfolio`);
    payload.set('from_name', 'Portfolio contact form');
    payload.set('name', name);
    payload.set('email', email);
    payload.set('message', message);
    try {
      const response = await fetch(CONTACT_FORM.endpoint, {
        method: 'POST',
        body: payload,
        headers: { Accept: 'application/json' },
      });
      const result = (await response.json().catch(() => ({}))) as { success?: boolean };
      if (response.ok && result.success) {
        form.reset();
        this.status.set('sent');
      } else {
        this.status.set('error');
      }
    } catch {
      this.status.set('error');
    }
  }

  protected clearError(field: Field): void {
    if (this.errors()[field]) this.errors.update((e) => ({ ...e, [field]: undefined }));
    if (this.status() === 'error') this.status.set('idle');
  }

  protected again(): void {
    this.status.set('idle');
    this.errors.set({});
  }
}
