import { Component, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import {
  IonContent,
  IonHeader,
  IonTitle,
  IonToolbar,
  IonLabel,
  IonItem,
  IonButtons,
  IonBackButton,
  IonButton,
  IonGrid,
  IonRow,
  IonCol,
  IonIcon,
  IonAccordion,
  IonAccordionGroup,
  IonSegment,
  IonSegmentButton,
} from '@ionic/angular';
import { VariabiliService } from '../../services/variabili';
import { addIcons } from 'ionicons';
import { chevronBack, chevronForward, add, todayOutline } from 'ionicons/icons';
import { AlertController } from '@ionic/angular/lazy';

@Component({
  selector: 'app-verifica-settimana',
  templateUrl: './verifica-settimana.page.html',
  styleUrls: ['./verifica-settimana.page.scss'],
  standalone: true,
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [
    IonContent,
    IonHeader,
    IonTitle,
    IonToolbar,
    CommonModule,
    FormsModule,
    IonLabel,
    IonItem,
    IonButtons,
    IonBackButton,
    IonButton,
    IonGrid,
    IonRow,
    IonCol,
    IonIcon,
    IonAccordion,
    IonAccordionGroup,
    IonSegment,
    IonSegmentButton,
  ],
})
export class VerificaSettimanaPage implements OnInit {
  dataInizio: Date = new Date();
  dataFine: Date = new Date();

  pasti: any;

  risultato: any = [];
  sempre: any = [];

  segmentValue: string = '';

  constructor(
    public variabili: VariabiliService,
    private alertCtrl: AlertController,
  ) {
    addIcons({ todayOutline, chevronBack, chevronForward, add });
  }

  ngOnInit() {
    // let range: any = this.variabili.getWeekBounds(new Date())
    // this.dataInizio = range.inizio
    // this.dataFine = range.fine

    // this.pasti = this.variabili.filterByDateRange(this.variabili.pasti, this.variabili.toYMD(this.dataInizio), this.variabili.toYMD(this.dataFine))

    // this.contaCibo()
    this.caricaPastiRange(new Date());
  }
  ionViewDidEnter() {
    this.variabili.modaleHelp('verifica');
  }

  onSegmentChange(event: any) {
    this.segmentValue = event?.detail?.value ?? '';
    this.pasti = this.variabili.filterByDateRange(
      this.variabili.pasti,
      this.variabili.toYMD(this.dataInizio),
      this.variabili.toYMD(this.dataFine),
    );

    this.contaCibo();
  }

  caricaPastiRange(data?: Date) {
    if (!data) {
      data = new Date();
    }
    let range: any = this.variabili.getWeekBounds(data);
    this.dataInizio = range.inizio;
    this.dataFine = range.fine;

    this.pasti = this.variabili.filterByDateRange(
      this.variabili.pasti,
      this.variabili.toYMD(this.dataInizio),
      this.variabili.toYMD(this.dataFine),
    );

    this.contaCibo();
  }

  contaCibo() {
    let risultato: any = [];
    let sempre: any = [];
    this.variabili.cibo.forEach((cat: any) => {
      cat.pietanze.forEach((pietanza: any) => {
        let voce: any = undefined;
        //if (pietanza.frequenza < 7) {
        voce = JSON.parse(JSON.stringify(pietanza));
        voce.categoria = cat.nome;

        let totale: number = 0;
        //cose che non posso mangiare sempre
        this.pasti.forEach((giorno: any) => {
          let conta: any = [];
          if (giorno.colazione) {
            conta = giorno.colazione.filter((voce: any) => {
              return voce.nome == pietanza.nome;
            });
          }
          totale = totale + conta.length;
          if (giorno.pranzo) {
            conta = giorno.pranzo.filter((voce: any) => {
              return voce.nome == pietanza.nome;
            });
          }
          totale = totale + conta.length;
          if (giorno.cena) {
            conta = giorno.cena.filter((voce: any) => {
              return voce.nome == pietanza.nome;
            });
          }
          totale = totale + conta.length;
        });

        voce.totale = totale;
        voce.ordine = voce.frequenza - totale;
        //}

        if (voce && pietanza.frequenza < 7) {
          risultato.push(voce);
        }
        if (voce && pietanza.frequenza == 7) {
          sempre.push(voce);
        }
      });
    });

    let risultatoSort: any = risultato.sort((a: any, b: any) => {
      if (a.ordine < b.ordine) {
        return 1;
      } else {
        if (a.ordine == b.ordine) {
          if (a.totale < b.totale) {
            return -1;
          } else {
            return 1;
          }
        } else {
          return -1;
        }
      }
    });

    this.risultato = risultatoSort;
    //console.log('risultato', risultato)

    this.risultato = this.risultato.filter((voce: any) => {
      return (
        voce.categoria == this.segmentValue || this.segmentValue.length == 0
      );
    });

    let sempreSort: any = sempre.sort((a: any, b: any) => {
      if (a.totale > b.totale) {
        return -1;
      } else {
        return 1;
      }
    });
    this.sempre = sempreSort;

    this.sempre = this.sempre.filter((voce: any) => {
      return (
        voce.categoria == this.segmentValue || this.segmentValue.length == 0
      );
    });
    //console.log('sempre', sempre)
  }

  indietro() {
    this.dataInizio.setDate(this.dataInizio.getDate() - 1);

    this.caricaPastiRange(this.dataInizio);
  }

  avanti() {
    this.dataFine.setDate(this.dataFine.getDate() + 1);

    this.caricaPastiRange(this.dataFine);
  }

  async quando(item: any) {
    const nome = item?.nome; // nome della pietanza cliccata
    if (!nome) return; // se manca il nome, esce

    const formatData = (iso: string) => {
      // converte yyyy-mm-dd in dd-mm-yyyy se possibile

      if (typeof iso !== 'string') return iso;
      const parts = iso.split('-');
      if (parts.length !== 3) return iso;

      const [yyyy, mm, dd] = parts;
      const giorni = ['Dom', 'Lun', 'Mar', 'Mer', 'Gio', 'Ven', 'Sab'];
      const dateObj = new Date(`${iso}T00:00:00`); // uso l’ISO per evitare ambiguità

      const giornoSettimana = giorni[dateObj.getDay()] ?? '';
      return `${giornoSettimana} ${dd}-${mm}-${yyyy}`;
    };

    const tipoKeys = (this.variabili.tipoPasto ?? []) // elenco dei tipi di pasto configurati
      .map((t: any) => (typeof t === 'string' ? t : t?.nome)) // normalizza: accetta stringa o oggetto con .nome
      .filter((k: any) => typeof k === 'string' && k.length > 0); // tiene solo chiavi valide non vuote
    const keys = tipoKeys.length ? tipoKeys : ['colazione', 'pranzo', 'cena']; // fallback ai pasti standard se vuoto

    const pastiOrd = (this.variabili.pasti ?? [])
      .slice()
      .sort((a: any, b: any) => b.data.localeCompare(a.data)); // copia ordinata per data decrescente

    for (const pasto of pastiOrd) {
      // scorre i giorni
      for (const key of keys) {
        // scorre i tipi di pasto del giorno
        const lista = pasto?.[key]; // array di pietanze per quel pasto
        if (!Array.isArray(lista)) continue; // salta se non e' un array
        const trovato = lista.some((p: any) => p?.nome === nome); // verifica se la pietanza e' presente
        if (trovato) {
          // se trovata
          const alert = await this.alertCtrl.create({
            // prepara alert Ionic
            header: nome, // titolo: nome pietanza
            message:
              'Hai mangiato ' + nome + ' il giorno ' + formatData(pasto.data), // messaggio: data del giorno
            buttons: ['OK'], // pulsante chiudi
          });
          await alert.present(); // mostra alert
          return; // termina funzione (esce da entrambi i cicli)
        }
      }
    }
    const alertNo = await this.alertCtrl.create({
      // prepara alert Ionic
      header: nome, // titolo: nome pietanza
      message: 'Non hai mai mangiato ' + nome, // messaggio: data del giorno
      buttons: ['OK'], // pulsante chiudi
    });
    await alertNo.present(); // mostra alert
  }
}
