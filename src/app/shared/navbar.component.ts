import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../service/auth.service';
import { StorageService } from '../service/storage';

@Component({
  selector: 'app-navbar',
  imports: [RouterLink, RouterLinkActive],
  template: `
    <nav class="appbar">
      <img class="logo" src="logo.png" width="40" height="40" alt="CartellApp" />
      <div class="links">
        <a routerLink="/home" routerLinkActive="active">Home</a>
        <a routerLink="/preventivi" routerLinkActive="active">Preventivi</a>
        <a routerLink="/riepilogo" routerLinkActive="active">Statistiche</a>
        <a routerLink="/spese" routerLinkActive="active">Spese</a>
        <a routerLink="/magazzino" routerLinkActive="active">Magazzino</a>
      </div>
      <button class="logout-btn" (click)="logout()">Logout</button>
    </nav>
  `,
  styles: `
  .appbar {
    display: flex;
    align-items: center;
    gap: 0.75rem;
    padding: 0.6rem 1.25rem;
    background: var(--surface);
    border-bottom: 1px solid var(--border);
    box-shadow: var(--shadow-sm);
    position: sticky;
    top: 0;
    z-index: 10;
    flex-wrap: wrap;
  }
  .logo { border-radius: 8px; flex-shrink: 0; }
  .links {
    display: flex;
    gap: 0.25rem;
    flex: 1;
    flex-wrap: wrap;
  }
  .links a {
    color: var(--text-soft);
    text-decoration: none;
    font-weight: 500;
    padding: 0.45rem 0.75rem;
    border-radius: var(--radius-sm);
    transition: background 0.15s ease, color 0.15s ease;
  }
  .links a:hover { background: var(--surface-2); color: var(--text); }
  .links a.active { color: var(--accent); background: var(--accent-soft); }
  .logout-btn {
    padding: 0.45rem 1rem;
    font-weight: 500;
    color: var(--danger);
    background: var(--danger-soft);
    transition: background 0.15s ease;
  }
  .logout-btn:hover { background: #f9dada; }
`,
})
export class NavbarComponent {
  router = inject(Router);
  auth = inject(AuthService);
  private storage = inject(StorageService);
  async logout() {
    await this.storage.backup(); // copia di sicurezza prima di uscire
    this.auth.logout();
    this.router.navigate(['login']);
  }
}
