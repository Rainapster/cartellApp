import { Component } from '@angular/core';
import { CartellaComponent } from './cartella.component';

@Component({
  selector: 'app-preventivi',
  imports: [CartellaComponent],
  template: `
    <h1 class="title">Preventivi</h1>
    <div class="cartella-container">
      <app-cartella modalita="preventivi" />
    </div>
  `,
  styles: `
.title {
  font-size: 1.9rem;
  font-weight: 600;
  text-align: center;
  color: var(--text);
  margin: 2rem 0 1rem;
}

.cartella-container {
  margin: 2rem auto;
  max-width: 800px;
}
  `,
})
export class PreventiviComponent {}
