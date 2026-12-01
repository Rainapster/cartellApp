import { CommonModule } from '@angular/common';
import { Component, inject, Input, HostListener, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { CartellaService } from '../service/cartella.service';
import { Cartella } from '../models/cartella.model';

@Component({
  selector: 'app-cartella',
  imports: [CommonModule, FormsModule],
  template: `
    <div class="search-box">
      <label>Cerca:</label>
      <input type="text" [(ngModel)]="ricerca" (keydown.enter)="searchCartella()" />
      <button (click)="searchCartella()">Cerca</button>
    </div>
    <div class="search-box justify-content-center">
      <button (click)="resetSearch()">{{ isPreventivi ? 'Mostra tutto' : 'Mostra attivi' }}</button>
      <button *ngIf="!isPreventivi" (click)="mostraSoloSaldati()">Mostra saldati</button>
    </div>
    <ng-container *ngIf="!isPreventivi">
      <p>Clienti Attivi: {{ getClientiAttivi() }}</p>
      <p>Clienti Saldati: {{ getClientiSaldati() }}</p>
    </ng-container>
    <p *ngIf="isPreventivi">Numero di preventivi: {{ elenco.length }}</p>
    <button id="addClientButton" (click)="aggiungiCliente()">
      {{ isPreventivi ? 'Aggiungi Preventivo' : 'Aggiungi Cliente' }}
    </button>

    <div *ngIf="modificheNonSalvate()" class="avviso-non-salvato" role="status">
      ⚠️ Ci sono modifiche non salvate. Premi <strong>Salva</strong> su ogni scheda per scriverle nel
      file.
    </div>

    <div *ngFor="let cartella of cartellePagina" class="container-cartelle">
      <div class="container-form" [class.aperta]="isAperta(cartella)">
        <button
          type="button"
          class="cartella-header"
          (click)="toggle(cartella)"
          [attr.aria-expanded]="isAperta(cartella)"
        >
          <span class="intest-nome">
            <span class="punto-dirty" *ngIf="isDirty(cartella)" title="Modifiche non salvate"></span>
            {{ (cartella.nome || cartella.cognome) ? (cartella.nome + ' ' + cartella.cognome) : 'Nuova scheda' }}
          </span>
          <span class="intest-via">{{ via(cartella) }}</span>
          <span class="intest-importo">
            <ng-container *ngIf="cartella._id">
              <ng-container *ngIf="isPreventivi">{{ srv.calculateTotal(cartella) | currency }}</ng-container>
              <ng-container *ngIf="!isPreventivi">
                <span *ngIf="srv.calculateTotal(cartella) > 0" class="deve"
                  >Deve {{ srv.calculateTotal(cartella) | currency }}</span
                >
                <span *ngIf="srv.calculateTotal(cartella) <= 0" class="saldato">Saldato</span>
              </ng-container>
            </ng-container>
          </span>
          <span class="chevron" [class.giu]="isAperta(cartella)">▾</span>
        </button>

        <div class="cartella-body" *ngIf="isAperta(cartella)">
        <label for="nome">Nome</label>
        <input type="text" name="nome" id="nome" [(ngModel)]="cartella.nome" />

        <label for="cognome">Cognome</label>
        <input type="text" name="cognome" id="cognome" [(ngModel)]="cartella.cognome" />

        <ng-container *ngIf="!isPreventivi">
          <label for="numero-cliente">Numero Cliente</label>
          <input
            type="number"
            name="numero-cliente"
            id="numero-cliente"
            [(ngModel)]="cartella.numeroCliente"
          />
        </ng-container>
        <div class="d-flex">
          <input
            type="text"
            name="tipoVia"
            id="tipoVia"
            [(ngModel)]="cartella.tipoVia"
            placeholder="Via/Piazza/Contrada/Viale"
          />
          <input
            type="text"
            name="nomevia"
            id="nomevia"
            [(ngModel)]="cartella.nomeVia"
            placeholder="inserisci il nome della via"
          />
          <input
            type="number"
            id="numero-via"
            [(ngModel)]="cartella.numeroVia"
            placeholder="Inserisci il numero civico"
          />
        </div>

        <button (click)="srv.aggiungiMerce(cartella)">Aggiungi Merce</button>
        <div *ngFor="let merce of cartella.merce; let i = index" class="field-merce">
          <label>Descrizione Merce</label>
          <input type="text" [(ngModel)]="merce.descrizione" />
          <label>Importo</label>
          <input type="number" [(ngModel)]="merce.importo" />
          <button class="remove" (click)="srv.rimuoviMerce(cartella, i)">
            Rimuovi Merce
          </button>
        </div>

        <ng-container *ngIf="!isPreventivi">
          <button (click)="srv.aggiungiRata(cartella)">Aggiungi Rata</button>
          <div *ngFor="let rata of cartella.rate; let i = index" class="field-rata">
            <label>Data Rata</label>
            <input type="date" [(ngModel)]="rata.data" />
            <label>Importo Rata</label>
            <input type="number" [(ngModel)]="rata.importo" />
            <button class="remove" (click)="srv.rimuoviRata(cartella, i)">
              Rimuovi Rata
            </button>
          </div>
          <p *ngIf="srv.isPagato(cartella)" style="color:red">Pagato</p>
        </ng-container>

        <p *ngIf="srv.calculateTotal(cartella) !== 0">
          Totale: {{ srv.calculateTotal(cartella) | currency }}
        </p>
        <p *ngIf="isDirty(cartella)" class="badge-non-salvato">● Modifiche non salvate</p>
        <div class="d-flex justify-content-between">
          <button id="save" [class.dirty]="isDirty(cartella)" (click)="salva(cartella)">
            {{ isPreventivi ? 'Salva Preventivo' : 'Salva Cartella' }}
          </button>
          <button *ngIf="cartella._id" (click)="stampa(cartella)">Stampa</button>
          <button *ngIf="isPreventivi" (click)="converti(cartella)">
            Converti in cartella
          </button>
          <button (click)="srv.removeClient(cartella)" class="remove">
            {{ isPreventivi ? 'Cancella Preventivo' : 'Cancella Cartella' }}
          </button>
        </div>
        </div>
      </div>
    </div>

    <div class="paginazione" *ngIf="totalePagine > 1">
      <button (click)="vaiAPagina(pagina - 1)" [disabled]="pagina === 1">‹ Precedente</button>
      <span>Pagina {{ pagina }} di {{ totalePagine }}</span>
      <button (click)="vaiAPagina(pagina + 1)" [disabled]="pagina === totalePagine">Successiva ›</button>
    </div>
  `,
  styles: `
/* Container principale di ogni cartella */
.container-cartelle {
  margin: 2rem auto;
  max-width: 800px;
  display: flex;
  justify-content: center;
}

/* Card bianca con ombra e bordi arrotondati */
.container-form {
  background-color: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  box-shadow: var(--shadow-sm);
  padding: 0;
  width: 100%;
  overflow: hidden;
  transition: box-shadow 0.2s ease;
}

/* Effetto hover leggero sulla card */
.container-form:hover {
  box-shadow: var(--shadow-md);
}
.container-form.aperta { box-shadow: var(--shadow-md); }

/* Intestazione cliccabile (scheda chiusa) */
.container-form .cartella-header {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  width: 100%;
  background: none;
  border: none;
  border-radius: 0;
  margin: 0;
  padding: 0.9rem 1.25rem;
  cursor: pointer;
  text-align: left;
  color: var(--text);
}
.container-form .cartella-header:hover { background: var(--surface-2); }
.intest-nome {
  font-weight: 600;
  display: flex;
  align-items: center;
  gap: 0.4rem;
  white-space: nowrap;
}
.intest-via {
  color: var(--text-soft);
  font-size: 0.9rem;
  flex: 1;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.intest-importo { font-weight: 600; white-space: nowrap; }
.intest-importo .deve { color: var(--danger); }
.intest-importo .saldato { color: var(--success); }
.punto-dirty {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--warning);
  display: inline-block;
  flex-shrink: 0;
}
.chevron {
  color: var(--text-soft);
  transition: transform 0.2s ease;
  flex-shrink: 0;
}
.chevron.giu { transform: rotate(180deg); }

/* Corpo della scheda (aperto) */
.cartella-body {
  padding: 1rem 1.25rem 1.25rem;
  border-top: 1px solid var(--border);
}

/* Stile uniforme per tutti gli input */
.container-form input,
.container-form select {
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
  padding: 0.5rem 0.75rem;
  margin-bottom: 1rem;
  width: 100%;
  transition: border-color 0.2s ease, box-shadow 0.2s ease;
}

/* Focus sugli input */
.container-form input:focus,
.container-form select:focus {
  outline: none;
  border-color: var(--accent);
  box-shadow: 0 0 0 3px var(--accent-soft);
}

/* Stile uniforme per i pulsanti all’interno delle card */
.container-form button {
  margin-bottom: 1rem;
  background-color: var(--accent);
  color: #fff;
  border: none;
  border-radius: var(--radius-sm);
  padding: 0.5rem 1rem;
  cursor: pointer;
  transition: background-color 0.2s ease;
}

/* Hover sui pulsanti */
.container-form button:hover {
  background-color: var(--accent-strong);
}

/* Allinea le label in verticale e dà un po’ di spazio */
.container-form label {
  font-weight: 500;
  margin-bottom: 0.25rem;
  display: block;
  color: var(--text-soft);
}

/* Spaziatura tra i gruppi di campi merce/rata */
.field-merce,
.field-rata {
  margin-bottom: 1.5rem;
  padding: 1rem;
  background-color: var(--surface-2);
  border-left: 4px solid var(--accent);
  border-radius: var(--radius-sm);
  display: flex;
  align-items: center;
  gap: 1rem;
}

/* Messaggio “Pagato” in evidenza */
.container-form p[style] {
  font-weight: bold;
  color: var(--success); /* verde “success” */
  text-align: center;
}

/* Bottone di ricerca */
.search-box {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  margin: 2rem auto;
  max-width: 800px;
}

.search-box input {
  flex: 1;
  padding: 0.5rem 0.75rem;
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
}

.search-box button {
  background-color: var(--accent);
  color: #fff;
  border: none;
  padding: 0.5rem 1rem;
  border-radius: var(--radius-sm);
  cursor: pointer;
  transition: background-color 0.2s ease;
}

.search-box button:hover {
  background-color: var(--accent-strong);
}


#save{
  background-color:  var(--success);
  transition: background-color 0.2s ease
}
#save:hover{
  background-color:#126b31;
}
#save.dirty{
  box-shadow: 0 0 0 3px rgba(180, 83, 9, 0.45);
}
.badge-non-salvato{
  color: var(--warning);
  font-weight: 600;
  font-size: 0.85rem;
  margin: 0 0 0.25rem;
}
.avviso-non-salvato{
  max-width: 800px;
  margin: 0 auto 1rem;
  background: var(--warning-soft);
  border: 1px solid #f3d6a6;
  color: #7a4e09;
  border-radius: var(--radius-sm);
  padding: 0.6rem 0.9rem;
}
.container-form button.remove{
  background-color:  var(--danger)
;
  transition: background-color 0.2s ease
}
.container-form button.remove:hover{
  background-color:var(--danger-strong);
}
#addClientButton {
  background-color: var(--success);
  color: #fff;
  border: none;
  padding: 0.5rem 1rem;
  border-radius: var(--radius-sm);
  cursor: pointer;
  transition: background-color 0.2s ease;
}

#addClientButton:hover {
  background-color: #126b31;
}

.paginazione {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 1rem;
  margin: 2rem auto;
}
.paginazione button {
  background-color: var(--accent);
  color: #fff;
  border: none;
  padding: 0.5rem 1rem;
  border-radius: var(--radius-sm);
  cursor: pointer;
}
.paginazione button:disabled {
  background-color: #c3c8d0;
  cursor: not-allowed;
}

  `,
})
export class CartellaComponent implements OnInit {
  // 'cartelle' in home, 'preventivi' nella pagina Preventivi
  @Input() modalita: 'cartelle' | 'preventivi' = 'cartelle';

  cartelleTrovate: Cartella[] = [];
  srv = inject(CartellaService);
  private router = inject(Router);
  ricerca: string | undefined;
  readonly perPagina = 10;
  paginaCorrente = 1;

  // Istantanea di ogni cartella com'era nel file: serve a capire cosa è stato
  // modificato e non ancora salvato (confronto per _id)
  private baseline = new Map<string, string>();

  // Schede attualmente aperte (a fisarmonica); di default sono tutte chiuse
  private aperte = new Set<Cartella>();

  isAperta(cartella: Cartella): boolean {
    return this.aperte.has(cartella);
  }
  toggle(cartella: Cartella): void {
    if (this.aperte.has(cartella)) this.aperte.delete(cartella);
    else this.aperte.add(cartella);
  }

  // Indirizzo in forma compatta per l'intestazione chiusa
  via(cartella: Cartella): string {
    return [cartella.tipoVia, cartella.nomeVia, cartella.numeroVia]
      .filter((p) => p !== undefined && p !== null && String(p).trim() !== '' && String(p) !== '0')
      .join(' ');
  }

  ngOnInit(): void {
    this.aggiornaBaseline();
  }

  private istantanea(c: Cartella): string {
    return JSON.stringify(c);
  }

  private aggiornaBaseline(): void {
    this.baseline.clear();
    for (const c of this.srv.cartelle) {
      if (c._id) this.baseline.set(c._id, this.istantanea(c));
    }
  }

  // Una cartella è "non salvata" se è nuova (senza _id) o diversa dal file
  isDirty(cartella: Cartella): boolean {
    if (!cartella._id) return true;
    return this.baseline.get(cartella._id) !== this.istantanea(cartella);
  }

  // Modifiche non salvate fra gli elementi visibili in questa pagina (cartelle o preventivi)
  modificheNonSalvate(): boolean {
    return this.elenco.some((c) => this.isDirty(c));
  }

  // Modifiche non salvate ovunque (serve per bloccare la chiusura della scheda)
  private haModificheNonSalvate(): boolean {
    return this.srv.cartelle.some((c) => this.isDirty(c));
  }

  // Avvisa se si chiude/ricarica la pagina con modifiche non salvate
  @HostListener('window:beforeunload', ['$event'])
  bloccaChiusura(e: BeforeUnloadEvent): void {
    if (this.haModificheNonSalvate()) {
      e.preventDefault();
      e.returnValue = '';
    }
  }

  async salva(cartella: Cartella): Promise<void> {
    if (await this.srv.save(cartella)) {
      // salvata nel file: aggiorno l'istantanea così la scheda risulta "pulita"
      if (cartella._id) this.baseline.set(cartella._id, this.istantanea(cartella));
    }
  }

  get isPreventivi(): boolean {
    return this.modalita === 'preventivi';
  }

  // Solo le cartelle o solo i preventivi, a seconda della pagina
  get elenco(): Cartella[] {
    return this.srv.cartelle.filter((cartella) => !!cartella.isPreventivo === this.isPreventivi);
  }

  // La lista da mostrare: i risultati della ricerca/filtro, oppure tutto l'elenco
  get listaAttiva(): Cartella[] {
    if(this.cartelleTrovate.length >0 ) return this.cartelleTrovate;
    return this.elenco.filter((cartella)=>!this.srv.isPagato(cartella))
  }

  get totalePagine(): number {
    return Math.max(1, Math.ceil(this.listaAttiva.length / this.perPagina));
  }

  // Evita di restare su una pagina vuota, ad esempio dopo aver cancellato l'ultima cartella
  get pagina(): number {
    return Math.min(this.paginaCorrente, this.totalePagine);
  }

  get cartellePagina(): Cartella[] {
    const inizio = (this.pagina - 1) * this.perPagina;
    return this.listaAttiva.slice(inizio, inizio + this.perPagina);
  }

  vaiAPagina(n: number) {
    this.paginaCorrente = Math.min(Math.max(1, n), this.totalePagine);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  aggiungiCliente() {
    const nuovo = this.srv.addNewClient(this.isPreventivi);
    this.aperte.add(nuovo); // la scheda nuova si apre subito, pronta da compilare
    this.cartelleTrovate = []; // torna alla lista completa, dove c'è il nuovo cliente
    this.vaiAPagina(this.totalePagine); // il nuovo cliente è in fondo, quindi sull'ultima pagina
  }

  stampa(cartella: Cartella) {
    this.router.navigate(['/search'], { queryParams: { id: cartella._id } });
  }

  async converti(preventivo: Cartella) {
    const risposta = prompt('Numero cliente da assegnare alla nuova cartella:');
    if (risposta === null) return; // annullato
    const numero = Number(risposta);
    if (!risposta.trim() || !Number.isInteger(numero) || numero <= 0) {
      alert('Inserisci un numero cliente valido');
      return;
    }
    if (await this.srv.convertiInCartella(preventivo, numero)) {
      // il preventivo è diventato una cartella: lo tolgo anche dai risultati mostrati qui
      this.cartelleTrovate = this.cartelleTrovate.filter((c) => c !== preventivo);
      if (preventivo._id) this.baseline.set(preventivo._id, this.istantanea(preventivo));
    }
  }

  searchCartella() {
    this.paginaCorrente = 1;
    const raw = this.ricerca ?? '';
    const term = raw.trim().toLowerCase(); // es. "giovanna sacco"
    const termNoSpace = term.replace(/\s+/g, ''); // es. "giovannasacco"

    const results = this.elenco.filter((cartella) => {
      const nome = (cartella.nome ?? '').trim().toLowerCase();
      const cognome = (cartella.cognome ?? '').trim().toLowerCase();

      return (
        // cognome esatto: "sacco"
        cognome === term ||
        // nome esatto: "giovanna"
        nome === term ||
        // nome + spazio + cognome: "giovanna sacco"
        `${nome} ${cognome}` === term ||
        // cognome + spazio + nome: "sacco giovanna"
        `${cognome} ${nome}` === term ||
        // nome+congnome senza spazi: "giovannasacco"
        `${nome}${cognome}` === termNoSpace ||
        // cognome+nome senza spazi: "saccogiovanna"
        `${cognome}${nome}` === termNoSpace ||
        //ricerca per numero cliente
        (!this.isPreventivi && raw.trim() === String(cartella.numeroCliente))
      );
    });

    if (results.length > 0) {
      this.cartelleTrovate = results;
    } else {
      alert('Nessun risultato trovato con i criteri inseriti.');
      this.cartelleTrovate = [];
    }
  }

  resetSearch() {
    this.paginaCorrente = 1;
    this.cartelleTrovate = [];
  }

  getClientiAttivi(): number {
    return this.elenco.filter((cartella) => !this.srv.isPagato(cartella)).length;
  }

  getClientiSaldati(): number {
    return this.elenco.filter((cartella) => this.srv.isPagato(cartella)).length;
  }

  mostraClientiAttivi(): void {
    this.mostraFiltrati(
      this.elenco.filter((cartella) => !this.srv.isPagato(cartella)),
      'Nessun cliente attivo.'
    );
  }

  mostraSoloSaldati(): void {
    this.mostraFiltrati(
      this.elenco.filter((cartella) => this.srv.isPagato(cartella)),
      'Nessun cliente saldato.'
    );
  }


  private mostraFiltrati(risultati: Cartella[], messaggioVuoto: string) {
    this.paginaCorrente = 1;
    this.cartelleTrovate = risultati;
    if (risultati.length === 0) alert(messaggioVuoto);
  }
}
