import { Component, OnInit, ChangeDetectionStrategy } from '@angular/core';

import { FormsModule } from '@angular/forms';
import {
  IonContent, IonHeader, IonTitle, IonToolbar, ModalController, IonModal, IonList, IonItem, IonSelect, IonSelectOption, IonInput
  , IonButtons, IonButton, IonIcon, IonLabel, IonFab, IonFabButton, AlertController, IonGrid, IonRow, IonCol
  , IonSegment, IonSegmentButton, IonItemOption, IonItemOptions, IonItemSliding, IonReorder, IonReorderGroup, ReorderEndCustomEvent
} from '@ionic/angular';
import { Storage } from '@ionic/storage-angular';
import { addIcons } from 'ionicons';
import { add, star, trashOutline, pencil, chevronBack } from 'ionicons/icons';
import { BackupService } from '../../services/backup';
import { VariabiliService } from '../../services/variabili';
import { LocalNotifications } from '@capacitor/local-notifications';

@Component({
  selector: 'app-pietanze',
  templateUrl: './pietanze.page.html',
  styleUrls: ['./pietanze.page.scss'],
  standalone: true,
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [IonContent, IonHeader, IonTitle, IonToolbar, FormsModule, IonList, IonItem, IonSelect, IonSelectOption, IonInput, IonButtons, IonButton, IonIcon, IonLabel, IonFab, IonFabButton, IonModal, IonSegment, IonSegmentButton, IonItemOption, IonItemOptions, IonItemSliding, IonReorder, IonReorderGroup, IonGrid, IonRow, IonCol]
})
export class PietanzePage implements OnInit {
  sceltaCibo: boolean = false
  sceltaCategoria: boolean = false

  oraNotifica: string = ''
  ora: string = ''
  minuti: string = ''

  idCibo: number = -1;
  idCategorie: number = -1;

  tabSelezionato: string = 'cibo';

  nome: string = '';
  frequenza: number = 1
  categoria: string = '';
  categoriaNome: string = '';

  sceltaPasto: boolean = false;
  pastoNome: string = '';
  currPasto: any;

  notaCibo: string = '';

  constructor(private modale: ModalController
    , private storage: Storage
    , private alertController: AlertController
    , private backup: BackupService
    , public variabili: VariabiliService
  ) {
    addIcons({trashOutline,chevronBack,add,pencil,star});
  }

  async ngOnInit() {
    addIcons({ add })
  }
  ionViewDidEnter() {
    this.variabili.modaleHelp('pietanze');
  }

  addPasto() {
    this.resetPastoForm();
    this.sceltaPasto = true
  }
  addCibo() {
    this.sceltaCibo = true
  }
  addCategoria() {
    this.sceltaCategoria = true
  }

  onWillDismiss(event: any) {
    this.sceltaCibo = false;
    this.sceltaCategoria = false;
    this.sceltaPasto = false;
    this.resetPastoForm();
  }

  cancel() {
    this.modale.dismiss();
  }

  modificaCategoria(cat: any) {
    this.categoriaNome = cat.nome;
    this.idCategorie = cat.id;
    this.sceltaCategoria = true;
  }

  modificaPasto(pasto: any) {
    this.pastoNome = pasto.nome;
    this.currPasto = pasto;
    this.ora = this.normalizeTimePart(pasto?.ora);
    this.minuti = this.normalizeTimePart(pasto?.minuti);
    this.syncOraNotifica();
    this.sceltaPasto = true;
  }

  async modificaCibo(cat: any, cibo: any) {
    this.categoria = cat.nome;
    this.nome = cibo.nome;
    this.frequenza = cibo.frequenza;
    this.notaCibo = cibo.nota;
    this.sceltaCibo = true;
    this.idCibo = cibo.id;
    this.idCategorie = cat.id;
  }

  async confirm() {
    let c: any = this.variabili.cibo.find((el: any) => {
      return el.id == this.idCategorie
    })
    if (!c) {
      c = this.variabili.cibo.find((el: any) => {
        return el.nome == this.categoria
      })
    }
    let pietanza: any = {}
    let id: Date = new Date();
    pietanza.id = id.getTime()

    if (this.idCibo > 0) {
      let p: any = c.pietanze.find((elp: any) => {
        return elp.id == this.idCibo
      })
      //console.log('cibo filtrato', p)
      pietanza = p;
    }
    let nomeOriginale: string = pietanza.nome + ''
    pietanza.nome = this.nome
    pietanza.frequenza = this.frequenza
    pietanza.nota = this.notaCibo
    if (this.idCibo < 0) {
      c.pietanze.push(pietanza);
    } else {
      if (nomeOriginale.length > 0) {
        //let pasti: any = await this.storage.get('pasti')
        let pastiDaReplace = this.replaceAll(JSON.stringify(this.variabili.pasti), nomeOriginale, pietanza.nome);
        this.storage.set('pasti', JSON.parse(pastiDaReplace));
        this.backup.backupJsons();
        this.notaCibo = '';
      }
    }
      c.pietanze.sort((a: any, b: any) => a.nome.localeCompare(b.nome, 'it', { sensitivity: 'base' }));

    this.idCategorie = -1;
    this.idCibo = -1
    await this.storage.set('cibo', this.variabili.cibo)
    this.backup.backupJsons();
    this.notaCibo = '';
    this.nome = '';
    this.frequenza = 1;
    this.categoria = '';

    this.modale.dismiss();
  }

  replaceAll(str: string, search: string, replacement: string) {
    const escaped = search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); // escape per regex
    return str.replace(new RegExp(escaped, 'g'), replacement);
  }

  addFab() {
    if (this.tabSelezionato == 'cibo') {
      this.addCibo();
      return;
    }
    if (this.tabSelezionato == 'pasti') {
      this.addPasto();
      return;
    }
    this.addCategoria()
  }

  async confirmCategoria() {
    let c: any = this.variabili.cibo.find((el: any) => {
      return el.id == this.idCategorie
    })
    if (!c) {
      c = {};
      let id: Date = new Date();
      c.id = id.getTime()
      c.nome = this.categoriaNome
      c.pietanze = []
      this.variabili.cibo.push(c)
    } else {
      c.nome = this.categoriaNome
    }

    await this.storage.set('cibo', this.variabili.cibo)
    this.backup.backupJsons();
    this.categoriaNome = '';

    this.modale.dismiss();
  }

  async confirmPasto() {
    //console.log('salva tipo pasto', this.pastoNome)
    if (!Array.isArray(this.variabili.tipoPasto)) {
      this.variabili.tipoPasto = [];
    }
    let c: any = this.variabili.tipoPasto.find((el: any) => {
      return el.nome == this.pastoNome
    })


    //console.log('esiste tipo pasto?', c)
    const nomePulito = (this.pastoNome ?? '').trim();
    this.pastoNome = nomePulito;
    const oraValida = this.isValidHour(this.ora) ? this.ora : '';
    const minutiValidi = this.isValidMinute(this.minuti) ? this.minuti : '';

    if (!c) {
      //console.log('esiste currPasto?', this.currPasto)
      if (this.currPasto) {
        //sono in modifica, ma non avendo trovato il nome vuol dire che ho modificato quello
        this.currPasto.nome = this.pastoNome;
        this.currPasto.ora = oraValida;
        this.currPasto.minuti = minutiValidi;
      } else {
        //non c'è currpasto, quindi ne creo una nuovo
        const maxId = this.maxIdTipoPasto() ;
        //creo il pasto
        c = {}
        c.nome = this.pastoNome;
        c.id = maxId + 1;
        c.ora = oraValida;
        c.minuti = minutiValidi;
        //lo assegno a currpasto e lo aggiungo all'elenco
        this.currPasto = c;
        this.variabili.tipoPasto.push(c)
      }

      //console.log('variabili.tipopasto', this.variabili.tipoPasto)
    } else {
      //esiste il nome e sono in modifica
      if (this.currPasto && this.currPasto.nome != this.pastoNome) {
        //il nome scelto esiste, ma non è della voce in modifica
        return;
      } else {
        if (this.currPasto) {
          //sono in modifica e non ho cambiato nome visto che esiste, aggiorno ora e minuti
          this.currPasto.ora = oraValida;
          this.currPasto.minuti = minutiValidi;
        }
      }
    }

    if (!this.currPasto.id){
      this.currPasto.id = this.maxIdTipoPasto() + 1;
     }
    await this.syncPastoNotification(this.currPasto);
    this.resetPastoForm();

    await this.storage.set('tipo', this.variabili.tipoPasto)
    this.backup.backupJsons();
    this.pastoNome = '';

    this.modale.dismiss();
  }

  resetOra() {
    this.ora = '';
    this.minuti = '';
    this.syncOraNotifica();
  }

  /** Restituisce il massimo id valido (numerico) ignorando undefined; se nessun id valido, 0. */
  private maxIdTipoPasto(): number {
    const ids = (this.variabili.tipoPasto ?? [])
      .map((x: any) => x?.id)
      .filter((v: any) => typeof v === 'number' && !isNaN(v));
    return ids.length ? Math.max(...ids) : 0;
  }

  setOra(ora: string) {
    this.ora = this.normalizeTimePart(ora);
    this.syncOraNotifica();
  }
  setMinuti(minuti: string) {
    this.minuti = this.normalizeTimePart(minuti);
    this.syncOraNotifica();
  }

  async presentAlertPasto(tipo: any) {
    const alert = await this.alertController.create({
      header: 'Elimina',
      message: 'Rimuovere ' + tipo + '?',
      buttons: [{
        text: 'Elimina',
        handler: () => { this.eliminaPasto(tipo) }
      }, {
        text: 'Annulla',
        role: 'cancel'
      }],
    });

    await alert.present();
  }

  async presentAlertCategoria(cat: any) {
    const alert = await this.alertController.create({
      header: 'Elimina',
      message: 'Rimuovere ' + cat.nome + ' e tutti gli alimenti associati?',
      buttons: [{
        text: 'Elimina',
        handler: () => { this.elimina(cat) }
      }, {
        text: 'Annulla',
        role: 'cancel'
      }],
    });

    await alert.present();
  }

  async presentAlertCibo(cat: any, cibo: any) {
    const alert = await this.alertController.create({
      header: 'Elimina',
      message: 'Rimuovere ' + cibo.nome + '?',
      buttons: [{
        text: 'Elimina',
        handler: () => { this.elimina(cat, cibo) }
      }, {
        text: 'Annulla',
        role: 'cancel'
      }],
    });

    await alert.present();
  }

  async eliminaPasto(tipo: string) {
    let c: any = this.variabili.tipoPasto.find((el: any) => {
      return el == tipo
    })
    if (c) {
      let idNotifica: number = c.id;
      let i = this.variabili.tipoPasto.indexOf(c)
      this.variabili.tipoPasto.splice(i, 1)

      //rimuovo la notifica se esiste
      await this.cancelPastoNotification(idNotifica);

      await this.storage.set('tipo', this.variabili.tipoPasto)
      this.backup.backupJsons();

      return;
    }

    await this.storage.set('tipo', this.variabili.tipoPasto)
    this.backup.backupJsons();
    this.pastoNome = '';

    this.modale.dismiss();
  }

  async elimina(cat: any, cibo?: any) {
    let c: any = this.variabili.cibo.find((el: any) => {
      return el.nome == cat.nome
    })

    if (!cibo) {
      //elimino la categoria
      let i = this.variabili.cibo.indexOf(c)
      this.variabili.cibo.splice(i, 1)

      await this.storage.set('cibo', this.variabili.cibo)
      this.backup.backupJsons();

      return;
    }
    let p: any = c.pietanze.find((el: any) => {
      return el.nome == cibo.nome
    })

    let i = c.pietanze.indexOf(p)
    c.pietanze.splice(i, 1)

    await this.storage.set('cibo', this.variabili.cibo)
    this.backup.backupJsons();
  }

  async handleReorderEnd(event: ReorderEndCustomEvent) {
    // The `from` and `to` properties contain the index of the item
    // when the drag started and ended, respectively
    //console.log('Dragged from index', event.detail.from, 'to', event.detail.to);

    // Finish the reorder and position the item in the DOM based on
    // where the gesture ended. This method can also be called directly
    // by the reorder group.
    this.variabili.tipoPasto = event.detail.complete(this.variabili.tipoPasto);
    await this.storage.set('tipo', this.variabili.tipoPasto);
    this.backup.backupJsons();
  }

  private resetPastoForm() {
    this.pastoNome = '';
    this.currPasto = undefined;
    this.ora = '';
    this.minuti = '';
    this.oraNotifica = '';
  }

  private normalizeTimePart(value: any): string {
    if (value === null || value === undefined) return '';
    const normalized = value.toString().trim();
    return normalized;
  }

  private isValidHour(value: string): boolean {
    if (!/^\d{1,2}$/.test(value)) return false;
    const hour = parseInt(value, 10);
    return hour >= 0 && hour <= 23;
  }

  private isValidMinute(value: string): boolean {
    if (!/^\d{1,2}$/.test(value)) return false;
    const minute = parseInt(value, 10);
    return minute >= 0 && minute <= 59;
  }

  private syncOraNotifica() {
    if (this.isValidHour(this.ora) && this.isValidMinute(this.minuti)) {
      this.oraNotifica = `${this.ora.padStart(2, '0')}:${this.minuti.padStart(2, '0')}`;
      return;
    }
    this.oraNotifica = '';
  }

  private async cancelPastoNotification(notificationId: number) {
    if (!notificationId || isNaN(notificationId)) return;
    try {
      await LocalNotifications.cancel({
        notifications: [{ id: notificationId }]
      });
    } catch (err) {
      console.warn('Errore cancellazione notifica', err);
    }
  }

  private async syncPastoNotification(pasto: any) {
    const notificationId = pasto?.id;
    await this.cancelPastoNotification(notificationId);

    const hour = this.isValidHour(pasto?.ora?.toString?.() ?? '') ? parseInt(pasto.ora, 10) : NaN;
    const minute = this.isValidMinute(pasto?.minuti?.toString?.() ?? '') ? parseInt(pasto.minuti, 10) : NaN;
    if (isNaN(hour) || isNaN(minute)) {
      pasto.ora = '';
      pasto.minuti = '';
      return;
    }

    const permissions = await LocalNotifications.checkPermissions();
    if (permissions.display !== 'granted') {
      const requested = await LocalNotifications.requestPermissions();
      if (requested.display !== 'granted') return;
    }

    const data = new Date();
    data.setHours(hour, minute, 0, 0);
    if (data <= new Date()) {
      data.setDate(data.getDate() + 1);
    }

    await LocalNotifications.schedule({
      notifications: [
        {
          title: 'Promemoria pasto',
          body: `Hai inserito il pasto (${pasto.nome})?`,
          id: notificationId,
          schedule: {
            at: data,
            repeats: true,
            every: 'day'
          }
        }
      ]
    });
  }
}
