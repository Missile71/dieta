import { Component, OnInit, ChangeDetectionStrategy } from '@angular/core';

import { FormsModule } from '@angular/forms';
import { IonContent, IonHeader, IonTitle, IonToolbar, IonItem, IonLabel, IonSelect, IonSelectOption, IonIcon, IonFooter, IonButton, IonButtons, IonList } from '@ionic/angular';
import { RouterLink } from '@angular/router';
import { VariabiliService } from '../../services/variabili';
import { Storage } from '@ionic/storage-angular';
import { addIcons } from 'ionicons';
import { cloudDownloadOutline, printOutline, calendarNumberOutline, helpCircleOutline, notificationsOutline, refreshOutline } from 'ionicons/icons';
import { App } from '@capacitor/app';
import { LocalNotifications } from '@capacitor/local-notifications';

@Component({
  selector: 'app-utility',
  templateUrl: './utility.page.html',
  styleUrls: ['./utility.page.scss'],
  standalone: true,
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [IonContent, IonHeader, IonTitle, IonToolbar, FormsModule, IonItem, IonLabel, IonSelect, IonSelectOption, RouterLink, IonIcon, IonFooter, IonButton, IonButtons, IonList]
})
export class UtilityPage implements OnInit {
  versione: string = '';
  primoGiornoSettimana: string = '0';
  private giorniSettimana: string[] = ['Domenica', 'Lunedì', 'Martedì', 'Mercoledì', 'Giovedì', 'Venerdì', 'Sabato'];
  notificheAttive: { id: number; title: string; body: string; quando: string }[] = [];

  constructor(private variabili: VariabiliService
    , private storage: Storage
  ) {
      addIcons({cloudDownloadOutline,printOutline,calendarNumberOutline,helpCircleOutline,notificationsOutline,refreshOutline}); }

  async ngOnInit() {
    await this.leggiVersioneApp();
    this.variabili.primoGiornoSettimana = await this.storage.get('primoGiornoSettimana');
    this.primoGiornoSettimana = this.variabili.primoGiornoSettimana + '';
    await this.caricaNotificheAttive();
  }
  ionViewDidEnter() {
    this.variabili.modaleHelp('utility');
    this.caricaNotificheAttive();
  }
  cambiaPrimoGiorno(event: any) {
    this.primoGiornoSettimana = event.detail.value;
    this.variabili.primoGiornoSettimana = parseInt(this.primoGiornoSettimana);
    this.storage.set('primoGiornoSettimana', this.variabili.primoGiornoSettimana)
  }

  private async leggiVersioneApp() {
    try {
      const info = await App.getInfo();
      const build = info.build ? ` (build ${info.build})` : '';
      this.versione = `Versione ${info.version}${build}`;
    } catch (errore) {
      this.versione = 'Versione non disponibile';
      console.error('Errore lettura versione app', errore);
    }
  }

  giornoDaNumero(valore: string): string {
    const indice = parseInt(valore, 10);
    if (isNaN(indice) || indice < 0 || indice > 6) { return ''; }
    return this.giorniSettimana[indice];
  }

  async caricaNotificheAttive() {
    try {
      const pending = await LocalNotifications.getPending();
      this.notificheAttive = (pending.notifications ?? [])
        .map((notification: any) => ({
          id: notification.id,
          title: notification.title ?? 'Notifica',
          body: notification.body ?? '',
          quando: this.formatSchedule(notification.schedule)
        }))
        .sort((a, b) => a.id - b.id);
    } catch (errore) {
      console.error('Errore lettura notifiche attive', errore);
      this.notificheAttive = [];
    }
  }

  private formatSchedule(schedule: any): string {
    const at = schedule?.at ? new Date(schedule.at) : undefined;
    if (at && !isNaN(at.getTime())) {
      return at.toLocaleString('it-IT', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    }

    if (schedule?.every) {
      return `Ripetizione: ${schedule.every}`;
    }

    return 'Programmazione non disponibile';
  }

}
