import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { IconComponent } from '../../shared/icon.component';
import { RevealDirective } from '../../shared/reveal.directive';

/** Home-page invitation to Career Quest (/play). */
@Component({
  selector: 'app-play-teaser',
  imports: [RouterLink, IconComponent, RevealDirective],
  template: `
    <section id="play" class="section">
      <div class="container">
        <div class="teaser card" appReveal>
          <div class="copy">
            <p class="eyebrow">Interactive</p>
            <h2 class="section-title">Prefer to play? Explore my career as a game.</h2>
            <p class="section-lead">
              Career Quest is a small platformer through my last 5+ years. Collect the skills I picked up, jump on
              bugs to fix them, and stop at the screens to see the projects I built.
            </p>
            <div class="cta">
              <a class="btn btn-primary" routerLink="/play">
                <app-icon name="gamepad" />
                Play Career Quest
              </a>
              <span class="note">A minute or two · keyboard or touch</span>
            </div>
          </div>

          <svg class="scene" viewBox="0 0 320 190" aria-hidden="true">
            <rect class="ground" x="0" y="160" width="320" height="30" />
            <rect class="edge" x="0" y="160" width="320" height="1.5" />
            <rect class="plat" x="120" y="112" width="90" height="10" rx="4" />
            <g class="token">
              <rect x="136" y="80" width="58" height="18" rx="9" />
              <text x="165" y="93">Angular</text>
            </g>
            <g class="kiosk">
              <rect class="post" x="270" y="128" width="4" height="32" />
              <rect class="screen" x="250" y="100" width="44" height="30" rx="5" />
              <rect class="glow" x="254" y="104" width="36" height="22" rx="3" />
            </g>
            <g class="bug">
              <ellipse cx="236" cy="153" rx="10" ry="6" />
              <circle class="eye" cx="230" cy="151" r="1.8" />
            </g>
            <g class="hero">
              <rect class="body" x="40" y="132" width="20" height="24" rx="6" />
              <rect class="visor" x="43" y="137" width="14" height="8" rx="3" />
              <rect class="body" x="44" y="155" width="4" height="5" />
              <rect class="body" x="52" y="155" width="4" height="5" />
            </g>
          </svg>
        </div>
      </div>
    </section>
  `,
  styles: `
    .teaser {
      display: grid;
      grid-template-columns: 1.15fr 1fr;
      align-items: center;
      gap: 2rem;
      padding: clamp(1.5rem, 4vw, 2.75rem);
      overflow: hidden;
    }
    .cta {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 0.75rem 1.25rem;
      margin-top: 1.75rem;
    }
    .note {
      font-size: 0.85rem;
      color: var(--text-subtle);
    }
    .scene {
      width: 100%;
      border: 1px solid var(--border);
      border-radius: var(--radius);
      background: var(--bg);
    }
    .ground {
      fill: var(--surface);
    }
    .edge,
    .post {
      fill: var(--border);
    }
    .plat,
    .screen {
      fill: var(--surface-2);
      stroke: var(--border);
    }
    .token rect {
      fill: var(--surface);
      stroke: var(--accent);
      stroke-width: 1.2;
    }
    .token text {
      font: 600 9px var(--font-sans);
      fill: var(--text);
      text-anchor: middle;
    }
    .glow {
      fill: var(--accent);
      opacity: 0.4;
    }
    .bug ellipse {
      fill: #e5735a;
    }
    .eye {
      fill: #fff;
    }
    .body {
      fill: var(--fill);
    }
    .visor {
      fill: var(--fill-ink);
    }
    .hero {
      animation: hop 2.4s var(--ease) infinite;
    }
    .token {
      animation: bob 2s ease-in-out infinite;
    }
    .bug {
      animation: crawl 3s ease-in-out infinite alternate;
    }
    @keyframes hop {
      0%, 35%, 100% { transform: translate(0, 0); }
      50% { transform: translate(45px, -72px); }
      62%, 75% { transform: translate(90px, -48px); }
      88% { transform: translate(45px, -62px); }
    }
    @keyframes bob {
      50% { transform: translateY(-4px); }
    }
    @keyframes crawl {
      to { transform: translateX(-24px); }
    }
    @media (prefers-reduced-motion: reduce) {
      .hero, .token, .bug { animation: none; }
    }
    @media (max-width: 800px) {
      .teaser {
        grid-template-columns: 1fr;
      }
      .scene {
        order: -1;
      }
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PlayTeaserComponent {}
