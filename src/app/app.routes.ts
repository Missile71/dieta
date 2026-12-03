import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./pages/checkin/checkin.page').then( m => m.CheckinPage),
  },
  {
    path: 'app',
    loadChildren: () => import('./tabs/tabs.routes').then((m) => m.routes),
  },
  {
    path: 'pasti',
    loadComponent: () => import('./pages/pasti/pasti.page').then( m => m.PastiPage)
  },
  {
    path: 'pietanze',
    loadComponent: () => import('./pages/pietanze/pietanze.page').then( m => m.PietanzePage)
  },
  {
    path: 'indicazioni',
    loadComponent: () => import('./pages/indicazioni/indicazioni.page').then( m => m.IndicazioniPage)
  },
  {
    path: 'stampa',
    loadComponent: () => import('./pages/stampa/stampa.page').then( m => m.StampaPage)
  },
  {
    path: 'verifica-settimana',
    loadComponent: () => import('./pages/verifica-settimana/verifica-settimana.page').then( m => m.VerificaSettimanaPage)
  },
  {
    path: 'backup-restore',
    loadComponent: () => import('./pages/backup-restore/backup-restore.page').then( m => m.BackupRestorePage)
  },
  {
    path: 'pdf-viewer',
    loadComponent: () => import('./pages/pdf-viewer/pdf-viewer.page').then( m => m.PdfViewerPage)
  },
  {
    path: 'datimedici',
    loadComponent: () => import('./pages/datimedici/datimedici.page').then( m => m.DatimediciPage)
  },
  {
    path: 'utility',
    loadComponent: () => import('./pages/utility/utility.page').then( m => m.UtilityPage)
  },
  {
    path: 'help',
    loadComponent: () => import('./pages/help/help.page').then( m => m.HelpPage)
  },
  {
    path: 'checkin',
    loadComponent: () => import('./pages/checkin/checkin.page').then( m => m.CheckinPage)
  },
];
