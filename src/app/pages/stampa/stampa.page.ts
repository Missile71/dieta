import { Component, OnInit, ChangeDetectionStrategy } from '@angular/core';

import { FormsModule } from '@angular/forms';
import {
  IonBackButton,
  IonContent, IonHeader, IonTitle, IonToolbar, IonDatetime, IonSegment, IonButton, IonLabel
  , IonSegmentButton, NavController, IonButtons
} from '@ionic/angular';
import { PdfPastiService } from '../../services/pdf-pasti';
//import { FileOpener, FileOpenerOptions } from '@capacitor-community/file-opener';
import { VariabiliService } from '../../services/variabili';
import { Storage } from '@ionic/storage-angular';
import { Capacitor } from '@capacitor/core';
import { Share } from '@capacitor/share';

@Component({
  selector: 'app-stampa',
  templateUrl: './stampa.page.html',
  styleUrls: ['./stampa.page.scss'],
  standalone: true,
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [IonBackButton, IonContent, IonHeader, IonTitle, IonToolbar, FormsModule, IonDatetime, IonSegment, IonButton, IonLabel, IonSegmentButton, IonButtons]
})
export class StampaPage implements OnInit {
  dataInizio: Date = new Date();
  dataFine: Date = new Date();

  dataI: string = ''
  dataF: string = ''

  tabSelezionato: string = 'inizio'

  primoGiornoSettimana: number = 0

  constructor(private pdfPasti: PdfPastiService
    , private variabili: VariabiliService
    , private navCtrl: NavController
    , private storage: Storage) { }

  ngOnInit() {

  }
  async ionViewDidEnter() {
    this.variabili.modaleHelp('stampa');

    this.variabili.primoGiornoSettimana = await this.storage.get('primoGiornoSettimana');
    this.primoGiornoSettimana = this.variabili.primoGiornoSettimana;

    let range: any = this.variabili.getWeekBounds(new Date())
    this.dataInizio = range.inizio
    this.dataFine = range.fine
    this.dataI = new Date(range.inizio.getTime() - range.inizio.getTimezoneOffset() * 60_000).toISOString()
    this.dataF = new Date(range.fine.getTime() - range.fine.getTimezoneOffset() * 60_000).toISOString()
  }

  dataInizioChange(e: any) {
    this.dataInizio = new Date(e.detail.value)
  }
  dataFineChange(e: any) {
    this.dataFine = new Date(e.detail.value)
  }



  menoDiUnaSettimana() {
    const MS_PER_DAY = 24 * 60 * 60 * 1000;
    const diffDays = Math.round((this.dataFine.getTime() - this.dataInizio.getTime()) / MS_PER_DAY);
    if (diffDays < 7) {
      let range: any = this.variabili.getWeekBounds(this.dataInizio)
      this.dataInizio = range.inizio
      this.dataFine = range.fine
    }
  }
  async stampa() {
    //controllo che il range sia almeno una settimana
    this.menoDiUnaSettimana();

    //let pasti: any = await this.storage.get('pasti')
    let pastiSort = this.variabili.pasti.sort((a: any, b: any) => {
      if (a.data > b.data) {
        return 1;
      } else {
        return -1
      }
    })

    const { uri, fileName } = await this.pdfPasti.exportPastiToPdf(
      pastiSort,
      this.variabili.toYMD(this.dataInizio),
      this.variabili.toYMD(this.dataFine),
      7
    );

    if (Capacitor.isNativePlatform()) {
      await Share.share({
        title: fileName,
        text: 'PDF pasti settimanali',
        files: [uri],
        dialogTitle: 'Condividi o stampa PDF',
      });
      return;
    }

    window.open(this.pdfPasti.lastGeneratedPdfSrc, '_blank', 'noopener');
  }


  onClick() {
    this.navCtrl.navigateForward('/app/tabs/stampa/backup-restore')
  }
}
