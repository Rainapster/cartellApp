import { Component, inject, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { AuthService } from '../service/auth.service';
import { StorageService, BackupEntry } from '../service/storage';

interface BackupVista {
  entry: BackupEntry;
  data: string;
  cartelle: number;
  spese: number;
}

@Component({
  selector: 'app-login',
  imports: [FormsModule, CommonModule],
  template: `
    <div class="d-flex flex-column container_login">
      <div class="login" *ngIf="!auth.isLoggedIn()" (keydown.enter)="login()">
        <p>Inserisci le tue credenziali</p>
        <input type="email" [(ngModel)]="email" placeholder="Email" />
        <input type="password" [(ngModel)]="password" placeholder="Password" />
        <button (click)="login()">Accedi</button>
      </div>
      <div class="login" *ngIf="auth.isLoggedIn()">
        <p>Scegli il file dei dati</p>
        <button *ngIf="savedFileName" (click)="reconnect()">Apri {{ savedFileName }}</button>
        <button (click)="openFile()">Apri un altro file</button>
        <button (click)="createFile()">Crea nuovo file</button>
        <button class="secondary" (click)="toggleBackups()">
          {{ mostraBackup ? 'Nascondi backup' : 'Ripristina da backup' }}
        </button>

        <div *ngIf="mostraBackup" class="backup-list">
          <p *ngIf="backups.length === 0" class="text-muted">Nessun backup disponibile.</p>
          <div *ngFor="let b of backups" class="backup-item">
            <div class="backup-info">
              <strong>{{ b.data | date : 'dd/MM/yyyy HH:mm' }}</strong>
              <small>{{ b.cartelle }} cartelle · {{ b.spese }} spese</small>
            </div>
            <button (click)="ripristina(b)">Ripristina</button>
          </div>
        </div>
      </div>
      <p *ngIf="errorMessage" class="text-danger">{{ errorMessage }}</p>
    </div>
  `,
  styles: `

  .container_login{
    width: 100%;
    height: 100%;
    align-items:center;
    justify-content: center;
  }
  .login{
    display: flex;
    flex-direction: column;
    width: 300px;
    height:auto;
  }
  .secondary{
    background:var(--text-soft);
  }
  .backup-list{
    margin-top: 0.75rem;
    border-top: 1px solid #dee2e6;
    padding-top: 0.5rem;
  }
  .backup-item{
    display:flex;
    align-items:center;
    justify-content:space-between;
    gap:0.5rem;
    padding:0.4rem 0;
    border-bottom:1px solid #f1f3f5;
  }
  .backup-info{
    display:flex;
    flex-direction:column;
  }
  .backup-info small{
    color:var(--text-soft);
  }
  `,
})
export class LoginComponent implements OnInit {
  auth = inject(AuthService);
  private storage = inject(StorageService);
  private router = inject(Router);

  email: string = '';
  password: string = '';
  errorMessage: string | null = null;
  savedFileName: string | null = null;
  mostraBackup = false;
  backups: BackupVista[] = [];

  async ngOnInit() {
    this.savedFileName = await this.storage.savedFileName();
  }

  async login() {
    this.errorMessage = null;
    if (!(await this.auth.login(this.email, this.password))) {
      this.errorMessage = 'Email o password errate';
      return;
    }
    if (this.savedFileName) await this.reconnect();
  }

  reconnect() {
    return this.run(() => this.storage.reconnect());
  }
  openFile() {
    return this.run(() => this.storage.openFile());
  }
  createFile() {
    return this.run(() => this.storage.createFile());
  }

  async toggleBackups() {
    this.mostraBackup = !this.mostraBackup;
    if (this.mostraBackup) {
      const entries = await this.storage.listBackups();
      this.backups = entries.map((entry) => {
        let cartelle = 0;
        let spese = 0;
        try {
          const dati = JSON.parse(entry.json);
          cartelle = dati.cartelle?.length ?? 0;
          spese = dati.spese?.length ?? 0;
        } catch {
          // backup illeggibile: lo mostro comunque con conteggi a 0
        }
        return { entry, data: entry.date, cartelle, spese };
      });
    }
  }

  ripristina(b: BackupVista) {
    const quando = new Date(b.entry.date).toLocaleString('it-IT');
    if (!confirm(`Ripristinare il backup del ${quando}? I dati attuali verranno sostituiti.`)) {
      return;
    }
    return this.run(async () => {
      await this.storage.restoreBackup(b.entry);
      return true;
    });
  }

  private async run(action: () => Promise<boolean>) {
    this.errorMessage = null;
    try {
      if (await action()) this.router.navigate(['home']);
    } catch (e: any) {
      // AbortError = l'utente ha chiuso la finestra di scelta del file
      if (e?.name !== 'AbortError') {
        console.error(e);
        this.errorMessage = 'Impossibile aprire il file';
      }
    }
  }
}
