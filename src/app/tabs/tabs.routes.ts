import { Routes } from '@angular/router';
import { TabsPage } from './tabs.page';

export const routes: Routes = [
  {
    path: 'tabs',
    component: TabsPage,
    children: [
       {
        path: 'utility',
        children: [
          {
            path: '',
            pathMatch: 'full',
            loadComponent: () =>
              import('../pages/utility/utility.page').then(m => m.UtilityPage),
          },
          {
            path: 'stampa',
            loadComponent: () =>
             import('../pages/stampa/stampa.page').then((m) => m.StampaPage),
          },
          {
            path: 'backup-restore',
            loadComponent: () =>
              import('../pages/backup-restore/backup-restore.page').then(m => m.BackupRestorePage)
          },
        ],
      },
      {
        path: 'pasti',
        children: [
          {
            path: '',
            pathMatch: 'full',
            loadComponent: () =>
              import('../pages/pasti/pasti.page').then(m => m.PastiPage),
          },
          {
            path: 'verifica-settimana',
            loadComponent: () =>
              import('../pages/verifica-settimana/verifica-settimana.page')
                .then(m => m.VerificaSettimanaPage),
          },
        ],
      },
      {
        path: 'pietanze',
        loadComponent: () =>
          import('../pages/pietanze/pietanze.page').then((m) => m.PietanzePage),
      },
      {
        path: 'datimedici',
        loadComponent: () =>
          import('../pages/datimedici/datimedici.page').then((m) => m.DatimediciPage),
      },
      {
        path: 'indicazioni',
        children: [
          {
            path: '',
            pathMatch: 'full',
            loadComponent: () =>
              import('../pages/indicazioni/indicazioni.page').then((m) => m.IndicazioniPage),
          }
        ],

      },
      {
        path: 'stampa',
        children: [
          {
            path: '',
            pathMatch: 'full',
            loadComponent: () =>
              import('../pages/stampa/stampa.page').then((m) => m.StampaPage),
          },
          {
            path: 'backup-restore',
            loadComponent: () =>
              import('../pages/backup-restore/backup-restore.page').then(m => m.BackupRestorePage)
          },
        ],

      },
      {
        path: 'backup-restore',
        children: [
          {
            path: '',
            loadComponent: () =>
              import('../pages/backup-restore/backup-restore.page').then(m => m.BackupRestorePage)
          },
        ],

      },
      {
        path: '',
        redirectTo: '/app/tabs/pasti',
        pathMatch: 'full',
      },
    ],
  },
  {
    path: '',
    redirectTo: '/app/tabs/pasti',
    pathMatch: 'full',
  },
];
