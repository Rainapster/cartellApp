import { Component, inject } from '@angular/core';
import { RouterModule } from '@angular/router';
import { CartellaComponent } from './cartella.component';
import { Router } from '@angular/router';

@Component({
  selector: 'app-home',
  imports: [RouterModule, CartellaComponent],
  template: `
    <h1 class="title">
      {{ title }}
    </h1>
    <h3 class="subtitle">
      {{ subtitle }}
    </h3>
    <div class="button-container">
      <button class="btn preventivo-btn" (click)="preventivo()">
        Stampa Cartella
      </button>
    </div>
    <div class="cartella-container">
      <app-cartella modalita="cartelle" />
    </div>
  `,
  styles: `
.title {
  font-size: 1.9rem;
  font-weight: 600;
  text-align: center;
  color: var(--text);
  margin: 2rem 0 0.25rem;
}
.subtitle {
  font-size: 1.05rem;
  text-align: center;
  color: var(--text-soft);
  margin-bottom: 2rem;
}
.button-container {
  display: flex;
  justify-content: center;
  gap: 1rem;
  margin-bottom: 2rem;
}
.btn {
  padding: 0.6rem 1.25rem;
  font-size: 0.95rem;
  font-weight: 500;
  border: none;
  border-radius: var(--radius-sm);
  cursor: pointer;
  transition: background-color 0.15s ease;
}
.preventivo-btn {
  background-color: var(--accent);
  color: #fff;
}
.preventivo-btn:hover {
  background-color: var(--accent-strong);
}
.cartella-container {
  margin: 2rem auto;
  max-width: 820px;
}
  `,
})
export class HomeComponent {
  title = 'CartellApp!';
  subtitle = "L'app del commesso";
  router = inject(Router);
  preventivo() {
    this.router.navigate(['search']);
  }
}
