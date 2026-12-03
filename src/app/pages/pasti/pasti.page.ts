import { Component, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import {
  IonFooter,
  IonContent, IonHeader, IonTitle, IonToolbar, IonItem, IonLabel, IonButton, IonButtons, IonModal, IonIcon, IonList, IonDatetime, IonInput, IonTextarea
} from '@ionic/angular';
import { ModalController, AlertController, NavController } from '@ionic/angular';
import { Storage } from '@ionic/storage-angular';
import { addIcons } from 'ionicons';
import { add, checkboxSharp, checkboxOutline, checkmarkOutline, chevronBack } from 'ionicons/icons';
import { BackupService } from '../../services/backup';
import { VariabiliService } from '../../services/variabili';
import { Keyboard } from '@capacitor/keyboard';
import { LocalNotifications } from '@capacitor/local-notifications';

@Component({
  selector: 'app-pasti',
  templateUrl: './pasti.page.html',
  styleUrls: ['./pasti.page.scss'],
  standalone: true,
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [IonFooter, IonInput, IonTextarea, FormsModule, IonDatetime, IonList, IonContent, IonHeader, IonTitle, IonToolbar
    , CommonModule, FormsModule, IonItem, IonLabel, IonButton, IonButtons, IonModal, IonIcon]
})
export class PastiPage implements OnInit {
  isKeyboard: boolean = true;

  ciboCategoria: any = []
  pastiFiltro: any = []

  cibo:any={
    nome:'',
    nota:'',
    frequenza: 1
  }

  sceltaCibo: boolean = false
  modalPietanza: boolean = false

  frequenza: number = 0
  pietanza: any
  categoria: string = ''
  notaPietanza: string = ''
  notaGiorno: string = ''

  dataCorrente: string = ''

  pastoSelezionato: any = undefined

  step: number = 0

  needBackup: boolean = false;

  primoGiornoSettimana: number = 0

  constructor(private modale: ModalController
    , private navCtrl: NavController
    , private storage: Storage
    , private alertController: AlertController
    , private backup: BackupService
    , public variabili: VariabiliService) {

    addIcons({ checkmarkOutline, add, chevronBack, checkboxOutline, checkboxSharp });
  }

  async ngOnInit() {
    this.isKeyboard = false;
    Keyboard.addListener('keyboardDidShow', info => {
      this.isKeyboard = true;
    });

    Keyboard.addListener('keyboardDidHide', () => {
      this.isKeyboard = false;
    });


    await this.ensureLocalNotificationPermission();

  }


  // Verifica ed eventualmente richiede i permessi per le notifiche locali
  async ensureLocalNotificationPermission(): Promise<boolean> {
    const current = await LocalNotifications.checkPermissions();
    if (current.display === 'granted') {
      return true;
    }

    const requested = await LocalNotifications.requestPermissions();
    return requested.display === 'granted';
  }

  vaiPasti() {
    this.navCtrl.navigateRoot('/app/tabs/pietanze');
  }

  vaiBackup() {
    this.navCtrl.navigateRoot('/app/tabs/utility/backup-restore');
  }
  async verificaBackup() {
    let valore: any = await this.storage.get('dateBackup');
    //console.log('verificaBackup, dateBackup',valore)
    if (!valore) {
      this.needBackup = false;
      return;
    }
    this.needBackup = false;
    const setteGiorniFa = new Date().getTime() - (7 * 24 * 60 * 60 * 1000);
    valore.forEach((element: any) => {
      if (element.data) {
        const dataBackup = new Date(element.data).getTime();
        if (!isNaN(dataBackup) && dataBackup < setteGiorniFa) {
          this.needBackup = true;
        }
      }
    });

  }

  async ionViewDidEnter() {

    this.verificaBackup();
    this.variabili.modaleHelp('pasti');

    this.variabili.primoGiornoSettimana = await this.storage.get('primoGiornoSettimana');
    this.primoGiornoSettimana = this.variabili.primoGiornoSettimana;

    let d: string = this.variabili.toYMD(new Date())
    if (this.dataCorrente.length == 0) { this.dataCorrente = d }
    setTimeout(() => { this.pastiData(this.dataCorrente) }, 1000);

  }

  async salvaNotaGiorno() {
    if (this.pastiFiltro.length == 0) {
      this.creaPastoVuoto(this.dataCorrente);

      // this.variabili.pasti.push({
      //   "data": this.dataCorrente,
      //   "colazione": [],
      //   "pranzo": [],
      //   "merenda": [],
      //   "cena": [],
      //   "nota": ""
      // })
    }
    this.pastiFiltro = this.variabili.pasti.filter((pasto: any) => {
      return pasto.data == this.dataCorrente
    })

    this.pastiFiltro[0].nota = this.notaGiorno;
    await this.storage.set('pasti', this.variabili.pasti)
    this.backup.backupJsons();
  }

  creaPastoVuoto(d: string) {
    let pastoVuoto: any = {}
    pastoVuoto.data = d;
    pastoVuoto.nota = '';

    this.variabili.tipoPasto.forEach((tipo: any) => {
      pastoVuoto[tipo.nome] = []
    });
    this.variabili.pasti.push(pastoVuoto);
    this.pastiFiltro.push(pastoVuoto);
  }

  async deleteCibo(pasto: any, cibo: any, indice: number) {
    const alert = await this.alertController.create({
      header: 'Elimina',
      message: 'Rimuovere ' + cibo.nome,
      buttons: [{
        text: 'Elimina',
        handler: () => { this.elimina(pasto, cibo, indice) }
      }, {
        text: 'Annulla',
        role: 'cancel'
      }],
    });

    await alert.present();
  }

  async elimina(pasto: any, cibo: any, indice: number) {
    let p = this.variabili.pasti.filter((pasto: any) => {
      return pasto.data == this.dataCorrente
    })
    // let c = p[0][pasto].filter((ilcibo: any) => {
    //   return ilcibo.nome == cibo
    // })

    //let i = p[0][pasto].indexOf(c)
    p[0][pasto.nome].splice(indice, 1)

    await this.storage.set('pasti', this.variabili.pasti);
    this.backup.backupJsons();
  }


  filtroPasti(e: any) {
    let d: string = this.variabili.toYMD(new Date(e.detail.value))
    this.pastiData(d)
  }
  pastiData(d: any) {
    this.dataCorrente = d
    this.pastiFiltro = this.variabili.pasti.filter((pasto: any) => {
      return pasto.data == d
    })
    if (!this.pastiFiltro || this.pastiFiltro.length == 0) {
      this.pastiFiltro = []
      // this.pastiFiltro.push({
      //   "data": d,
      //   "colazione": [],
      //   "pranzo": [],
      //   "merenda": [],
      //   "cena": [],
      //   "nota": ""
      // })
      this.creaPastoVuoto(d)
      this.notaGiorno = '';
      return;
    }
    this.notaGiorno = this.pastiFiltro[0].nota;
  }

  filtraCibo() {
    let categoria = this.variabili.cibo.filter((cibo: any) => {
      return cibo.nome == this.categoria
    })
    this.ciboCategoria = categoria[0].pietanze
  }

  async confirm(chiudi?: boolean, nonInLista?:boolean) {
    // if (this.pastiFiltro.length == 0) {
    //   this.variabili.pasti.push({
    //     "data": this.dataCorrente,
    //     "colazione": [],
    //     "pranzo": [],
    //     "cena": []
    //   })
    // }
    this.pastiFiltro = this.variabili.pasti.filter((pasto: any) => {
      return pasto.data == this.dataCorrente
    })
    if (this.pastiFiltro.length == 0) {
      this.creaPastoVuoto(this.dataCorrente);
      // this.variabili.pasti.push({
      //   "data": this.dataCorrente,
      //   "colazione": [],
      //   "pranzo": [],
      //   "merenda": [],
      //   "cena": [],
      //   "nota": ""
      // })
      this.pastiFiltro = this.variabili.pasti.filter((pasto: any) => {
        return pasto.data == this.dataCorrente
      })
    }
    this.pastiFiltro[0][this.pastoSelezionato.nome] ??= [];
    if (nonInLista){
        this.pastiFiltro[0][this.pastoSelezionato.nome].push({ nome: this.cibo.nome, frequenza: this.cibo.frequenza, nota: this.cibo.nota })
      }else{
    this.pastiFiltro[0][this.pastoSelezionato.nome].push({ nome: this.pietanza.nome, frequenza: this.pietanza.frequenza, nota: this.notaPietanza })
      }
    
    await this.storage.set('pasti', this.variabili.pasti);
    this.backup.backupJsons();

    this.notaPietanza = '';
    this.pietanza = undefined;

    if (this.hasScheduledNotification(this.pastoSelezionato)) {

      this.skipNotificationUntilTomorrow(this.pastoSelezionato)
    }

    if (chiudi) { this.modale.dismiss() }
  }

  cancel() {
    this.modale.dismiss()
  }

  onWillDismiss(e: any) {
    this.sceltaCibo = false;
    this.modalPietanza = false;
  }

  addCibo(pasto: any) {
    this.pastoSelezionato = pasto;
    this.step = 1;
    this.sceltaCibo = true

  }

  verifica() {
    this.navCtrl.navigateForward('/app/tabs/pasti/verifica-settimana')
  }

  indietroPasto() {
    this.step--;
  }
  selezionaPasto(pasto: string) {
    this.pastoSelezionato = pasto;
    this.step++;
  }

  selezionaCategoria(cat: string) {
    this.categoria = cat;
    this.filtraCibo();
    this.step++;
  }

  selezionaCibo(cibo: string) {
    this.pietanza = cibo;
  }

  async skipNotificationUntilTomorrow(pasto: any) {
    if (!this.hasScheduledNotification(pasto)) {
      return;
    }

    // 1. Cancella la notifica attuale
    await LocalNotifications.cancel({ notifications: [{ id: pasto.id }] });

    // 2. Calcola le ore 09:00 del giorno dopo
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    tomorrow.setHours(parseInt(pasto.ora, 10), parseInt(pasto.minuti, 10), 0, 0);  //devo mettere l'ora/minuti del pasto selezionato

    // 3. Riprogramma la notifica ricorrente
    await LocalNotifications.schedule({
      notifications: [
        {
          title: "Promemoria pasto",
          body: "Hai aggiornato il pasto (" + pasto.nome + ")?",
          id: pasto.id,
          schedule: {
            at: tomorrow,
            repeats: true,
            every: 'day' // Ripete ogni giorno alla stessa ora
          }
        }
      ]
    });

    //console.log("Notifica di oggi saltata. Riprenderà il: ", tomorrow.toLocaleString());
  }

  fuoriElenco(){
    //una pietanza non in elenco e che non vale la pena inserire per la sua unicità
    this.modalPietanza=true
   }

   salvaPietanza(){
    this.confirm(true,true);
   }

  private hasScheduledNotification(pasto: any): boolean {
    if (!pasto?.id) return false;
    return this.isValidHour(pasto?.ora) && this.isValidMinute(pasto?.minuti);
  }

  private isValidHour(value: any): boolean {
    if (value === null || value === undefined) return false;
    const normalized = value.toString().trim();
    if (!/^\d{1,2}$/.test(normalized)) return false;
    const hour = parseInt(normalized, 10);
    return hour >= 0 && hour <= 23;
  }

  private isValidMinute(value: any): boolean {
    if (value === null || value === undefined) return false;
    const normalized = value.toString().trim();
    if (!/^\d{1,2}$/.test(normalized)) return false;
    const minute = parseInt(normalized, 10);
    return minute >= 0 && minute <= 59;
  }
}
