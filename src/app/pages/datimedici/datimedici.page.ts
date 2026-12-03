import { Component, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import {
  IonIcon, IonSegment, IonSegmentButton, IonGrid, IonRow, IonCol, IonFab, IonFabButton,
  IonDatetimeButton, IonDatetime, IonSelectOption, IonSelect, IonFabList,
  ModalController, IonContent, IonHeader, IonTitle, IonToolbar, IonItem, IonLabel, NavController,
  IonFooter, IonTextarea, IonButton, IonButtons, IonModal, AlertController, IonInput, IonItemDivider
} from '@ionic/angular';
import { VariabiliService } from '../../services/variabili';
import { BackupService } from '../../services/backup';
import { Storage } from '@ionic/storage-angular';
import { addIcons } from 'ionicons';
import { add, searchCircleOutline, chevronUp, analyticsOutline, appsOutline } from 'ionicons/icons';

@Component({
  selector: 'app-datimedici',
  templateUrl: './datimedici.page.html',
  styleUrls: ['./datimedici.page.scss'],
  standalone: true,
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [IonSelect, IonSelectOption, IonDatetimeButton, IonDatetime, IonFab, IonFabButton, IonGrid, IonRow, 
    IonCol, IonSegment, IonSegmentButton, IonIcon, IonModal, IonContent, IonHeader, IonTitle, IonToolbar, CommonModule,
     FormsModule, IonItem, IonLabel, IonButton, IonButtons, IonInput, IonItemDivider, IonFabList]
})
export class DatimediciPage implements OnInit {
  isModalTipoDato: boolean = false;
  isModalDato: boolean = false;
  tipoDato: string = '';
  valoreDato: string = '';
  dataDato: string | null = new Date().toISOString();
  segmentValue: string = '';

  valoriFiltrati: any[] = []

  visCerca: boolean = false;

  constructor(private navCtrl: NavController
    , public variabili: VariabiliService
    , private storage: Storage
    , private modalController: ModalController
    , private alertController: AlertController
    , private backup: BackupService) {

    addIcons({add,analyticsOutline,appsOutline,chevronUp,searchCircleOutline});
  }

  ngOnInit() {
    this.valoriFiltrati = JSON.parse(JSON.stringify(this.variabili.datiMedici.dati));
    this.ordinaValoriFiltratiPerData();
  }
  ionViewDidEnter() {
    this.variabili.modaleHelp('medici');
  }
  cerca() {
    this.visCerca = !this.visCerca;
    if (!this.visCerca) {
      this.segmentValue = '';
      this.valoriFiltrati = JSON.parse(JSON.stringify(this.variabili.datiMedici.dati));
      this.ordinaValoriFiltratiPerData();
    }
  }

  onSegmentChange(event: any) {
    this.segmentValue = event?.detail?.value ?? '';

    if (this.segmentValue.length == 0) {
      this.valoriFiltrati = JSON.parse(JSON.stringify(this.variabili.datiMedici.dati));
      this.ordinaValoriFiltratiPerData();
      return;
    }
    this.valoriFiltrati = this.variabili.datiMedici.dati.filter((item: any) => {
      return item.tipo == this.segmentValue;
    });
    this.ordinaValoriFiltratiPerData();
  }

  async salvaTipoDato() {
    if (this.tipoDato.length > 0) {
      this.variabili.datiMedici.tipodato.push(this.tipoDato);
      await this.storage.set('datiMedici', this.variabili.datiMedici)
      this.backup.backupJsons();
    }


    this.chiudi();


  }

  chiudi() {
    this.modalController.dismiss();
    this.isModalTipoDato = false;
    this.isModalDato = false;
  }

  addDato() {
    this.dataDato = new Date().toISOString();
    this.isModalDato = true;
  }

  addTipo() {
    this.tipoDato='';
    this.isModalTipoDato = true;
  }

  async salvaDato() {
    if (this.valoreDato.length > 0) {
      let dato: any = {}
      dato.data = this.dataDato;
      dato.tipo = this.tipoDato;
      dato.valore = this.valoreDato;

      this.variabili.datiMedici.dati.push(dato);

      await this.storage.set('datiMedici', this.variabili.datiMedici)
      this.backup.backupJsons();

    }

    this.chiudi();

    if (this.segmentValue.length == 0) {
      this.valoriFiltrati = JSON.parse(JSON.stringify(this.variabili.datiMedici.dati));
      this.ordinaValoriFiltratiPerData();
      return;
    }
    this.valoriFiltrati = this.variabili.datiMedici.dati.filter((item: any) => {
      return item.tipo == this.segmentValue;
    });
    this.ordinaValoriFiltratiPerData();

  }


  async delete(voce: any) {
    const indice = this.variabili.datiMedici.dati.findIndex((item: any) =>
      item.data === voce.data && item.tipo === voce.tipo && item.valore === voce.valore
    );

    const alert = await this.alertController.create({
      header: 'Elimina',
      message: 'Rimuovere ' + (voce?.tipo ?? ''),
      buttons: [{
        text: 'Elimina',
        handler: () => {
          if (indice > -1) {
            this.variabili.datiMedici.dati.splice(indice, 1)
            this.storage.set('datiMedici', this.variabili.datiMedici).then(() => {
              this.backup.backupJsons();
            })
            if (this.segmentValue.length == 0) {
              this.valoriFiltrati = JSON.parse(JSON.stringify(this.variabili.datiMedici.dati));
              this.ordinaValoriFiltratiPerData();
              return;
            }
            this.valoriFiltrati = this.variabili.datiMedici.dati.filter((item: any) => {
              return item.tipo == this.segmentValue;
            });
            this.ordinaValoriFiltratiPerData();
          }

        }
      }, {
        text: 'Annulla',
        role: 'cancel'
      }],
    });

    await alert.present();
  }

  // Ordina i valori filtrati per data decrescente (più recenti in alto)
  ordinaValoriFiltratiPerData() {
    this.valoriFiltrati.sort((a: any, b: any) => {
      const timeA = new Date(a?.data ?? 0).getTime();
      const timeB = new Date(b?.data ?? 0).getTime();
      return timeB - timeA;
    });
  }

}
