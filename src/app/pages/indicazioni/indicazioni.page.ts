import { Component, OnInit, ChangeDetectionStrategy } from '@angular/core';

import { FormsModule } from '@angular/forms';
import {
  ModalController, IonContent, IonHeader, IonTitle, IonToolbar, IonItem, IonLabel, NavController,
  IonFooter, IonTextarea, IonButton, IonButtons, IonModal, AlertController
} from '@ionic/angular';
import { Capacitor } from '@capacitor/core';
import { VariabiliService } from '../../services/variabili';
import { Storage } from '@ionic/storage-angular';
import { BackupService } from '../../services/backup';
import { NewlineToBrPipe } from '../../pipes/newline-to-br-pipe';

@Component({
  selector: 'app-indicazioni',
  templateUrl: './indicazioni.page.html',
  styleUrls: ['./indicazioni.page.scss'],
  standalone: true,
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [NewlineToBrPipe, IonFooter, IonModal, IonTextarea, IonContent, IonHeader, IonTitle, IonToolbar, FormsModule, IonItem, IonLabel, IonButton, IonButtons]
})
export class IndicazioniPage implements OnInit {
  isModalOpen: boolean = false;
  nuovaNota: string = '';
  noteDieta: string[] = [
    'Carboidrati, Proteine e verdure sempre',
    'Bere tutti i giorni almeno 1500-2000 ml di ACQUA preferibilmente NATURALE',
    'Consumare tutti i giorni max n.2 porzioni di FRUTTA FRESCA di stagione da mangiare a fine pranzo e a fine cena',
    'Consumare tutti i giorni UNA PORZIONE di VERDURA a ogni pasto alternando cotta e cruda condita con poco sale, spezie ed erbe aromatiche gradite e n.2 CUCCHIAI di OLIO d’OLIVA extravergine a pasto usato preferibilmente a crudo.',
    'Consumare UNA SOLA FONTE di CARBOIDRATI A PASTO preferibilmente INTEGRALI, meno raffinati e quindi più ricchi di fibra!',
    'Consumare UNA SOLA PROTEINA ALLA VOLTA senza mescolarle.',
    'La COTTURA delle pietanze e della verdura deve avvenire in assenza/o con una quantità minima di OLIO',
    '<b>COLAZIONE</b><br> <h3>a. WASA integrali n.3 oppure FETTE BISCOTTATE integrali n.3 con</h3> - PHILADELPHIA n.3 cucchiaini con MARMELLATA senza zucchero aggiunto n.1 cucchiaino:   mescolare la marmellata col formaggio e poi distribuire sulle fette<br>   - CREMA di FRUTTA SECCA (un solo ingrediente 100%) n.1 cucchiaino a fetta   <h3>b. YOGURT GRECO BIANCO 0% n.1 vasetto da g 170 oppure YOGURT INTERO BIANCO n.1 vasetto da g 125 con MANDORLE n.10 oppure NOCI n.3 sbriciolate e SEMI misti se graditi (lino, sesamo, zucca, girasole, chia)</h3>   <h3>c. CRACKER integrali n.1 pacchettino con</h3>   - PARMIGIANO snack n.1 max n.1 voltaasettimana<br>   - CREMA di FRUTTA SECCA (un solo ingrediente 100%) n.1 cucchiaino a fetta<br>   - FRUTTA FRESCA n.1 porzione   <h3>d. PANE g 50 integrale/ai cereali /farro/segale non confezionato con</h3>   - PROSCIUTTO crudo-cotto sgrassato<br>   - SPECK sgrassato +/- foglia di insalata /fetta di pomodoro<br>   - FESA DI TACCHINO/POLLO   <h3>e. BELLE BUONE Galbusera snack n.1 pacchettino + BANANA piccola n.1</h3>   ',
    'Qualche volta può fare colazione al bar e può scegliere una BRIOCHE con CAPPUCCINO/latte e caffè senza zucchero pur sapendo che è una colazione completamente diversa dal solito e anche piuttosto ricca in zuccheri; magari la potrebbe far seguire da una camminata che consuma parte di quegli  zuccheri!'
  ];

  constructor(private navCtrl: NavController
    , public variabili: VariabiliService
    , private storage: Storage
    , private modalController: ModalController
    , private alertController: AlertController
    , private backup: BackupService) { }

  ngOnInit() {
  }
  ionViewDidEnter() {
    this.variabili.modaleHelp('indicazioni');
  }
  chiudi() {
    this.modalController.dismiss();
    this.isModalOpen = false;
  }

  apri() {
    this.isModalOpen = true;
  }

  async salvaNota() {
    if (this.nuovaNota.length > 0) {
      this.variabili.note.push(this.nuovaNota);

      await this.storage.set('note', this.variabili.note)
      this.backup.backupJsons();

      this.chiudi();
    }

  }

  onClick() {
    const url = 'assets/consigli.pdf';
    if (Capacitor.getPlatform() === 'android') {
      // Vai alla pagina viewer (affidabile su Android)
      //this.router.navigateByUrl('/pdf-viewer?src=${encodeURIComponent(url)}');
      this.navCtrl.navigateForward('pdf-viewer', {
        queryParams: { src: url }
      })
    } else {
      window.open(url, '_blank', 'noopener');
    }
  }

  async delete(indice: number) {
    const alert = await this.alertController.create({
      header: 'Elimina',
      message: 'Rimuovere ' + this.variabili.note[indice],
      buttons: [{
        text: 'Elimina',
        handler: () => {
          this.variabili.note.splice(indice, 1)
          this.storage.set('note', this.variabili.note).then(() => {
            this.backup.backupJsons();
          })

        }
      }, {
        text: 'Annulla',
        role: 'cancel'
      }],
    });

    await alert.present();
  }
}
